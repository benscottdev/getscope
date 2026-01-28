import { createContext, useContext, useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'

const AuthContext = createContext({})

export const useAuth = () => {
    const context = useContext(AuthContext)
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider')
    }
    return context
}

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null)
    const [session, setSession] = useState(null)
    const [profile, setProfile] = useState(null)
    const [profileLoaded, setProfileLoaded] = useState(false)
    const [initializing, setInitializing] = useState(true)
    const navigate = useNavigate()

    // Use ref to track if initial auth has been completed
    const initialAuthCompleteRef = useRef(false)
    const fetchingProfileRef = useRef(false)
    const currentUserIdRef = useRef(null)

    // Fetch user profile from profiles table
    const fetchProfile = async (userId) => {
        // Prevent duplicate fetches for the same user
        if (fetchingProfileRef.current && currentUserIdRef.current === userId) {
            // Wait for the current fetch to complete
            while (fetchingProfileRef.current) {
                await new Promise(resolve => setTimeout(resolve, 100))
            }
            return
        }

        fetchingProfileRef.current = true
        currentUserIdRef.current = userId

        try {
            // Increase timeout to 10 seconds to handle Supabase cold starts
            const timeoutPromise = new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Profile fetch timeout')), 10000)
            )
            
            const fetchPromise = supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single()
            
            const { data, error } = await Promise.race([fetchPromise, timeoutPromise])

            if (error) {
                // If profile doesn't exist, set to null
                if (error.code === 'PGRST116') {
                    console.log('Profile not found in database')
                    setProfile(null)
                    setProfileLoaded(true)
                    return
                }

                // For other errors, just log but don't clear existing profile
                console.error('Error fetching profile:', error.message)
                setProfileLoaded(true)
                return
            }

            // Ensure onboarding_completed is a proper boolean
            const normalizedProfile = {
                ...data,
                onboarding_completed: Boolean(data.onboarding_completed)
            }
            
            setProfile(normalizedProfile)
            setProfileLoaded(true)
        } catch (error) {
            console.error('Exception in fetchProfile:', error.message)
            // On timeout or error, don't clear existing profile - just set profileLoaded
            // Only set profile to null if we don't have one yet
            setProfileLoaded(true)
        } finally {
            // Don't set initializing here - let the parent function handle it
            fetchingProfileRef.current = false
        }
    }

    // Initialize auth state
    useEffect(() => {
        let mounted = true
        
        // Get initial session
        const initializeAuth = async () => {
            try {
                const { data: { session } } = await supabase.auth.getSession()
                
                if (!mounted) return
                
                setSession(session)
                setUser(session?.user ?? null)

                if (session?.user) {
                    await fetchProfile(session.user.id)
                } else {
                    setProfile(null)
                    setProfileLoaded(true)
                }
            } catch (error) {
                console.error('Error in initializeAuth:', error)
                // Don't leave loading stuck on error
                if (mounted) {
                    setProfile(null)
                    setProfileLoaded(true)
                }
            } finally {
                if (mounted) {
                    setInitializing(false)
                    initialAuthCompleteRef.current = true
                }
            }
        }

        initializeAuth()

        // Listen for auth changes
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, session) => {
            try {
                // Skip all events during initial auth to prevent duplicate fetches
                if (!initialAuthCompleteRef.current) {
                    return
                }

                if (!mounted) return

                setSession(session)
                setUser(session?.user ?? null)

                if (session?.user) {
                    await fetchProfile(session.user.id)
                } else {
                    setProfile(null)
                    setProfileLoaded(true)
                }
            } catch (error) {
                console.error('Error in auth state change handler:', error)
                if (mounted) {
                    setProfile(null)
                    setProfileLoaded(true)
                }
            }
        })

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [])

    // Sign up new user
    const signUp = async (email, password, metadata = {}) => {
        try {
            const { data, error } = await supabase.auth.signUp({
                email,
                password,
                options: {
                    data: metadata,
                },
            })

            if (error) throw error

            return { data, error: null }
        } catch (error) {
            console.error('Error signing up:', error.message)
            return { data: null, error }
        }
    }

    // Sign in existing user
    const signIn = async (email, password) => {
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            })

            if (error) throw error

            return { data, error: null }
        } catch (error) {
            console.error('Error signing in:', error.message)
            return { data: null, error }
        }
    }

    // Sign out user
    const signOut = async () => {
        try {
            const { error } = await supabase.auth.signOut()
            if (error) throw error

            setUser(null)
            setSession(null)
            setProfile(null)
            setProfileLoaded(false)
            navigate('/login')
        } catch (error) {
            console.error('Error signing out:', error.message)
            throw error
        }
    }

    // Reset password
    const resetPassword = async (email) => {
        try {
            const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: `${window.location.origin}/reset-password`,
            })

            if (error) throw error

            return { data, error: null }
        } catch (error) {
            console.error('Error resetting password:', error.message)
            return { data: null, error }
        }
    }

    // Update user profile
    const updateProfile = async (userId, profileData) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .update({
                    ...profileData,
                    onboarding_completed: true
                })
                .eq('id', userId)
                .select()
                .single()

            if (error) throw error
            
            // Ensure onboarding_completed is a proper boolean
            const normalizedProfile = {
                ...data,
                onboarding_completed: Boolean(data.onboarding_completed)
            }
            
            setProfile(normalizedProfile)
            setProfileLoaded(true)
            
            return { data, error: null }
        } catch (error) {
            console.error('Error updating profile:', error.message)
            return { data: null, error }
        }
    }

    const value = {
        user,
        session,
        profile,
        profileLoaded,
        initializing,
        signUp,
        signIn,
        signOut,
        resetPassword,
        updateProfile,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}