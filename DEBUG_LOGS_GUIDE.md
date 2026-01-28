# Debug Logs Guide - Infinite Loading Investigation

## Overview

Comprehensive debug logging has been added to track the authentication flow and identify why the page might be stuck on the loading screen after reload.

## How to Use These Logs

1. **Open your browser's Developer Tools** (F12 or Cmd+Option+I on Mac)
2. **Go to the Console tab**
3. **Reload the page** while logged in
4. **Watch the console output** for the color-coded logs

## Log Color Coding

The logs use emoji prefixes to make them easy to identify:

- 🔵 **Blue Circle** - AuthContext initialization and setup
- ✅ **Green Check** - Successful operations (profile fetched)
- ❌ **Red X** - Errors or failures
- 🟢 **Green Circle** - Auth state change events
- 🟣 **Purple Circle** - ProtectedRoute evaluations
- 🟠 **Orange Circle** - OnboardingRoute evaluations

## Expected Log Flow

### Normal Page Reload (User with Completed Onboarding)

```
🔵 [AuthContext] useEffect starting - initializing auth
🔵 [AuthContext] Setting up auth state change listener
🔵 [AuthContext] Getting session...
🔵 [AuthContext] Session retrieved: User found
🔵 [AuthContext] Fetching profile for user: <user-id>
🔵 [fetchProfile] Starting profile fetch for user: <user-id>
✅ [fetchProfile] Profile fetched successfully: {data}
✅ [fetchProfile] Onboarding completed: true
🔵 [AuthContext] Profile fetch completed
🔵 [AuthContext] Setting loading to false
🟣 [ProtectedRoute] Render - loading: false user: true profile: true onboarding_completed: true
🟣 [ProtectedRoute] All checks passed - rendering children
```

### User Without Completed Onboarding

```
🔵 [AuthContext] useEffect starting - initializing auth
🔵 [AuthContext] Setting up auth state change listener
🔵 [AuthContext] Getting session...
🔵 [AuthContext] Session retrieved: User found
🔵 [AuthContext] Fetching profile for user: <user-id>
🔵 [fetchProfile] Starting profile fetch for user: <user-id>
✅ [fetchProfile] Profile fetched successfully: {data}
✅ [fetchProfile] Onboarding completed: false
🔵 [AuthContext] Profile fetch completed
🔵 [AuthContext] Setting loading to false
🟣 [ProtectedRoute] Render - loading: false user: true profile: true onboarding_completed: false
🟣 [ProtectedRoute] Onboarding not completed - redirecting to /onboarding
🟠 [OnboardingRoute] Render - loading: false user: true profile: true onboarding_completed: false
🟠 [OnboardingRoute] Rendering onboarding form
```

### Not Logged In

```
🔵 [AuthContext] useEffect starting - initializing auth
🔵 [AuthContext] Setting up auth state change listener
🔵 [AuthContext] Getting session...
🔵 [AuthContext] Session retrieved: No user
🔵 [AuthContext] No user session, skipping profile fetch
🔵 [AuthContext] Setting loading to false
🟣 [ProtectedRoute] Render - loading: false user: false profile: false onboarding_completed: undefined
🟣 [ProtectedRoute] No user - redirecting to /login
```

## Problematic Scenarios to Look For

### Scenario 1: Loading Never Becomes False

If you see:
```
🔵 [AuthContext] useEffect starting - initializing auth
🔵 [AuthContext] Getting session...
🟣 [ProtectedRoute] Render - loading: true user: false profile: false
🟣 [ProtectedRoute] Showing loading spinner (loading=true)
```

And then nothing else happens - **the initializeAuth async function is hanging**.

Possible causes:
- Supabase connection issue
- `getSession()` never resolves
- Network problem

### Scenario 2: Profile Fetch Hangs

If you see:
```
🔵 [AuthContext] Session retrieved: User found
🔵 [AuthContext] Fetching profile for user: <user-id>
🔵 [fetchProfile] Starting profile fetch for user: <user-id>
```

And then nothing else - **the profile fetch is hanging**.

Possible causes:
- Database query timeout
- Network issue
- Profile doesn't exist in database
- RLS policy blocking the query

### Scenario 3: Profile Fetch Error

If you see:
```
🔵 [fetchProfile] Starting profile fetch for user: <user-id>
❌ [fetchProfile] Error fetching profile: <error message>
```

**The profile query failed with an error**.

Common errors:
- "row not found" - Profile doesn't exist (trigger didn't fire on signup)
- "permission denied" - RLS policy issue
- "relation does not exist" - onboarding_completed column not added

### Scenario 4: User Exists But Profile is Null

If you see:
```
🔵 [AuthContext] Setting loading to false
🟣 [ProtectedRoute] Render - loading: false user: true profile: false
🟣 [ProtectedRoute] User exists but profile is null - showing loading spinner
```

And it stays there - **profile is null even though user exists**.

This is the safety check activating. The profile either:
- Failed to fetch (check for error logs above)
- Doesn't exist in database
- Has RLS blocking access

## Key State Values to Monitor

When looking at the logs, pay attention to these values:

### In AuthContext:
- **session**: Should be an object if user is logged in
- **user**: Should be an object if authenticated
- **profile**: Should be an object with user data
- **loading**: Should become `false` after initialization

### In ProtectedRoute/OnboardingRoute:
- **loading**: Should match AuthContext
- **user**: Boolean (true/false)
- **profile**: Boolean (true/false)
- **onboarding_completed**: Boolean or undefined

## Debugging Steps

1. **Check the very first logs** - Does the useEffect start?
   - If NO: React isn't mounting the component
   - If YES: Continue to step 2

2. **Check if getSession completes** - Do you see "Session retrieved"?
   - If NO: Supabase connection issue
   - If YES: Continue to step 3

3. **Check if profile fetch starts** - Do you see "Starting profile fetch"?
   - If NO: No user in session
   - If YES: Continue to step 4

4. **Check if profile fetch completes** - Do you see "Profile fetched successfully"?
   - If NO: Database/network issue (check errors)
   - If YES: Continue to step 5

5. **Check if loading becomes false** - Do you see "Setting loading to false"?
   - If NO: Async function never completed
   - If YES: Continue to step 6

6. **Check route component logs** - Do you see ProtectedRoute or OnboardingRoute render?
   - If NO: Routing issue
   - If YES: Check the state values

7. **Check final action** - Do you see "rendering children" or a redirect?
   - If NO: Stuck in a condition check
   - If YES: Should work correctly

## Common Issues and Solutions

### Issue: "Profile fetch Error: relation 'public.profiles' does not exist"
**Solution:** Run the initial schema SQL in Supabase

### Issue: "Profile fetch Error: relation does not have column 'onboarding_completed'"
**Solution:** Run the onboarding migration SQL in Supabase

### Issue: "Profile fetch Error: row not found"
**Solution:** The profile wasn't created for this user. Check if the trigger `on_auth_user_created` exists and is enabled

### Issue: Profile fetch succeeds but profile is null in routes
**Solution:** This shouldn't happen with the current code, but if it does, there's a state update timing issue

### Issue: Auth state change fires unexpectedly
**Solution:** This is normal - Supabase can fire auth state changes for token refresh. Check the event type in the logs

## Removing Debug Logs

Once the issue is identified and fixed, you can remove the debug logs by:

1. Searching for `console.log` in the three files
2. Removing all log statements
3. Or keeping them commented out for future debugging

## Files With Debug Logs

- `src/Context/AuthContext.jsx`
- `src/Components/ProtectedRoute.jsx`
- `src/Components/OnboardingRoute.jsx`

---

**When reporting the issue, please copy ALL console logs from page load to when it gets stuck.**
