import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import { useAuth } from './AuthContext'
import { supabase } from '../lib/supabaseClient'

const DataContext = createContext({})

export const useData = () => {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}

export const DataProvider = ({ children }) => {
  const { user } = useAuth()

  // State for data entities
  const [clients, setClients] = useState([])
  const [invoices, setInvoices] = useState([])
  const [receipts, setReceipts] = useState([])
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(false)
  
  // Track last fetch time to prevent excessive refetching
  const lastFetchTimeRef = useRef(0)

  // =====================================================
  // CLIENT MANAGEMENT FUNCTIONS
  // =====================================================

  // Fetch all clients for the current user
  const fetchClients = useCallback(async () => {
    if (!user) {
      setClients([])
      return { data: null, error: 'No user logged in' }
    }

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('clients')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error

      // Only update clients if we got data
      if (data) {
        setClients(data)
      }
      return { data, error: null }
    } catch (error) {
      console.error('Error fetching clients:', error.message)
      // Don't clear existing clients on error - keep them in state
      return { data: null, error }
    } finally {
      setLoading(false)
    }
  }, [user])

  // Add a new client
  const addClient = useCallback(async (clientData) => {
    if (!user) return { data: null, error: 'No user logged in' }

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('clients')
        .insert([{
          ...clientData,
          user_id: user.id
        }])
        .select()
        .single()

      if (error) throw error

      // Add to local state
      setClients(prev => [data, ...prev])
      return { data, error: null }
    } catch (error) {
      console.error('Error adding client:', error.message)
      return { data: null, error }
    } finally {
      setLoading(false)
    }
  }, [user])

  // Update an existing client
  const updateClient = useCallback(async (id, clientData) => {
    if (!user) return { data: null, error: 'No user logged in' }

    setLoading(true)
    try {
      const { data, error } = await supabase
        .from('clients')
        .update(clientData)
        .eq('id', id)
        .select()
        .single()

      if (error) throw error

      // Update local state
      setClients(prev => prev.map(client => 
        client.id === id ? data : client
      ))
      return { data, error: null }
    } catch (error) {
      console.error('Error updating client:', error.message)
      return { data: null, error }
    } finally {
      setLoading(false)
    }
  }, [user])

  // Delete a client
  const deleteClient = useCallback(async (id) => {
    if (!user) return { data: null, error: 'No user logged in' }

    setLoading(true)
    try {
      const { error } = await supabase
        .from('clients')
        .delete()
        .eq('id', id)

      if (error) throw error

      // Remove from local state
      setClients(prev => prev.filter(client => client.id !== id))
      return { data: true, error: null }
    } catch (error) {
      console.error('Error deleting client:', error.message)
      return { data: null, error }
    } finally {
      setLoading(false)
    }
  }, [user])

  // Refresh clients list
  const refreshClients = useCallback(async () => {
    return await fetchClients()
  }, [fetchClients])

  // Auto-fetch clients when user logs in
  useEffect(() => {
    if (user) {
      lastFetchTimeRef.current = Date.now()
      fetchClients()
    } else {
      // Clear clients when user logs out
      setClients([])
    }
  }, [user, fetchClients])

  // Refresh clients when tab becomes visible again (with cooldown)
  useEffect(() => {
    let hiddenTime = 0
    
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        // Track when tab becomes hidden
        hiddenTime = Date.now()
      } else if (document.visibilityState === 'visible' && user) {
        const now = Date.now()
        const timeSinceLastFetch = now - lastFetchTimeRef.current
        const timeHidden = hiddenTime ? now - hiddenTime : 0
        
        // Only refetch if:
        // 1. We've been hidden for more than 60 seconds, OR
        // 2. It's been more than 5 minutes since last fetch
        if (timeHidden > 60000 || timeSinceLastFetch > 300000) {
          lastFetchTimeRef.current = now
          fetchClients()
        }
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [user, fetchClients])

  const value = {
    // Data
    clients,
    invoices,
    receipts,
    notes,
    loading,

    // Client Methods
    fetchClients,
    addClient,
    updateClient,
    deleteClient,
    refreshClients,

    // Methods (to be implemented)
    // fetchInvoices,
    // addInvoice,
    // updateInvoice,
    // deleteInvoice,
    // fetchReceipts,
    // addReceipt,
    // updateReceipt,
    // deleteReceipt,
    // fetchNotes,
    // addNote,
    // updateNote,
    // deleteNote,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}
