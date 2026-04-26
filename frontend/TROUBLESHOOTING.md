# Frontend Troubleshooting Guide

## Common Issues and Solutions

### 1. Import Errors

#### Error: `Cannot resolve '@tanstack/react-query'`
**Solution:**
```bash
npm install @tanstack/react-query
```

#### Error: `Cannot resolve '@/...'`
**Cause:** Path alias not configured
**Solution:** Check `tsconfig.json` and `vite.config.ts` have the `@` alias configured.

### 2. Build Errors

#### Error: `Module not found`
**Solution:**
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

#### Error: TypeScript errors
**Solution:**
```bash
# Check TypeScript version
npm list typescript

# Reinstall if needed
npm install -D typescript@latest
```

### 3. Runtime Errors

#### Error: `401 Unauthorized`
**Cause:** Backend not running or JWT token expired
**Solution:**
1. Ensure backend is running on `http://localhost:8080`
2. Clear localStorage and login again
3. Check backend logs for authentication issues

#### Error: `Network Error` or `CORS Error`
**Cause:** Backend CORS not configured or backend not running
**Solution:**
1. Start backend: `cd backend && mvn spring-boot:run`
2. Check backend CORS configuration in `CorsConfig.java`
3. Verify API URL in `.env.development`

#### Error: `404 Not Found` on API calls
**Cause:** API endpoint doesn't exist or wrong URL
**Solution:**
1. Check backend controller endpoints
2. Verify API base URL in `frontend/src/services/api.ts`
3. Check browser Network tab for actual request URL

### 4. Development Server Issues

#### Error: Port 5173 already in use
**Solution:**
```bash
# Kill process on port 5173
lsof -ti:5173 | xargs kill -9

# Or use different port
npm run dev -- --port 3000
```

#### Error: `EADDRINUSE`
**Solution:**
```bash
# Find and kill the process
ps aux | grep vite
kill -9 <PID>
```

### 5. Styling Issues

#### Tailwind classes not working
**Solution:**
1. Check `tailwind.config.js` content paths
2. Restart dev server
3. Clear browser cache

#### Styles not updating
**Solution:**
```bash
# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

### 6. State Management Issues

#### Data not updating after mutation
**Cause:** Query not invalidated
**Solution:** Check that `queryClient.invalidateQueries()` is called after mutations

#### Stale data showing
**Solution:**
```typescript
// Adjust staleTime in main.tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0, // Always fetch fresh data
    },
  },
})
```

### 7. Form Validation Issues

#### Zod validation not working
**Solution:**
1. Check schema definition
2. Verify `zodResolver` is imported from `@hookform/resolvers/zod`
3. Check form registration

#### Form not submitting
**Solution:**
1. Check `handleSubmit` is called correctly
2. Verify `onSubmit` prop is passed
3. Check browser console for errors

### 8. Authentication Issues

#### Redirect loop after login
**Cause:** Auth state not updating
**Solution:**
1. Check `AuthContext` implementation
2. Verify token is stored in localStorage
3. Check `ProtectedRoute` logic

#### User logged out unexpectedly
**Cause:** Token expired or invalid
**Solution:**
1. Check token expiration time
2. Implement token refresh logic
3. Check backend JWT configuration

### 9. Performance Issues

#### Slow page loads
**Solution:**
1. Check Network tab for slow API calls
2. Implement pagination for large datasets
3. Use React.memo for expensive components
4. Enable code splitting

#### Memory leaks
**Solution:**
1. Clean up useEffect hooks
2. Cancel pending requests on unmount
3. Use AbortController for fetch requests

### 10. Build/Production Issues

#### Build fails
**Solution:**
```bash
# Check for TypeScript errors
npm run build

# Fix errors and rebuild
npm run build
```

#### Production build works but dev doesn't
**Solution:**
1. Clear Vite cache: `rm -rf node_modules/.vite`
2. Restart dev server
3. Check for environment-specific code

## Quick Fixes

### Reset Everything
```bash
# Nuclear option - reset everything
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Clear All Caches
```bash
# Clear Vite cache
rm -rf node_modules/.vite

# Clear browser cache
# Chrome: Cmd+Shift+Delete (Mac) or Ctrl+Shift+Delete (Windows)

# Clear localStorage
# Browser Console: localStorage.clear()
```

### Check Dependencies
```bash
# List all dependencies
npm list

# Check for outdated packages
npm outdated

# Update packages
npm update
```

## Debugging Tips

### 1. Browser DevTools
- **Console**: Check for JavaScript errors
- **Network**: Monitor API calls and responses
- **Application**: Check localStorage, cookies
- **React DevTools**: Inspect component state

### 2. VS Code Debugging
Add to `.vscode/launch.json`:
```json
{
  "type": "chrome",
  "request": "launch",
  "name": "Launch Chrome",
  "url": "http://localhost:5173",
  "webRoot": "${workspaceFolder}/frontend/src"
}
```

### 3. Console Logging
```typescript
// Add strategic console.logs
console.log('Data:', data);
console.log('Error:', error);
console.log('Loading:', isLoading);
```

### 4. React Query DevTools
Add to `main.tsx`:
```typescript
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

// In render
<ReactQueryDevtools initialIsOpen={false} />
```

## Getting Help

### Check Logs
1. Browser console
2. Terminal (Vite output)
3. Backend logs
4. Network tab

### Common Log Locations
- Frontend errors: Browser console
- API errors: Network tab
- Build errors: Terminal
- Backend errors: Backend console

### Useful Commands
```bash
# Check Node version
node --version

# Check npm version
npm --version

# List installed packages
npm list --depth=0

# Check for security issues
npm audit

# Fix security issues
npm audit fix
```

## Prevention

### Best Practices
1. Always run `npm install` after pulling changes
2. Keep dependencies up to date
3. Use TypeScript for type safety
4. Write error boundaries
5. Handle loading and error states
6. Test in multiple browsers
7. Clear cache regularly during development

### Code Quality
1. Use ESLint
2. Format with Prettier
3. Write meaningful commit messages
4. Review code before committing
5. Test before deploying

---

## Still Having Issues?

1. Check this guide first
2. Search error message online
3. Check GitHub issues
4. Ask for help with:
   - Error message
   - Steps to reproduce
   - Browser/OS version
   - Node/npm version
   - What you've tried

---

**Last Updated:** 2026-04-06
