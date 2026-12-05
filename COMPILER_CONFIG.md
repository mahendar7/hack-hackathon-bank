# Compiler & Build Configuration Guide

## Overview

This project uses multiple layers of compilation and configuration to ensure optimal performance, type safety, and code quality.

---

## 1. React Compiler Configuration

### Files
- **`babel.config.js`** - Babel configuration for React Compiler
- **`.babelrc.json`** - Alternative JSON format for Babel config
- **`compiler.config.js`** - React Compiler specific options

### What It Does
The React Compiler (Babel plugin) automatically optimizes React components by:
- Memoizing values and functions to reduce re-renders
- Analyzing dependencies automatically
- Generating optimized code at build time

### Configuration
```javascript
{
  "target": "19",                    // React 19 target
  "runtimeModule": "react/compiler-runtime"  // Runtime utilities
}
```

### Usage
```bash
npm run build      # Uses babel-plugin-react-compiler automatically
```

---

## 2. TypeScript Configuration

### Files
- **`tsconfig.json`** - Root configuration (references app & node)
- **`tsconfig.app.json`** - Application code configuration
- **`tsconfig.node.json`** - Build tools configuration
- **`tsconfig.strict.json`** - Alternative strict mode config

### Current Settings (tsconfig.app.json)
```
✅ target: ES2023 (modern JavaScript)
✅ strict: true (all strict checks enabled)
✅ noUnusedLocals: true (catch unused code)
✅ noUnusedParameters: true (catch unused params)
✅ noFallthroughCasesInSwitch: true (force break statements)
✅ verbatimModuleSyntax: true (strict module syntax)
✅ jsx: react-jsx (JSX transform)
```

### Type Safety Features
- **strictNullChecks**: Null/undefined must be explicitly handled
- **noImplicitAny**: Type annotations required
- **noImplicitThis**: this must be typed
- **strictPropertyInitialization**: Class properties must be initialized

---

## 3. Vite Build Configuration

### File: `vite.config.ts`

### Features
```typescript
export default defineConfig({
  plugins: [
    react(),                           // React plugin
    babel({ presets: [reactCompilerPreset()] })  // React Compiler
  ],
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:3001",
        changeOrigin: true
      }
    }
  }
});
```

### Build Output
- **Development**: Fast refresh, source maps
- **Production**: Minified, tree-shaken, optimized chunks

### Commands
```bash
npm run dev        # Development with HMR
npm run build      # Production build
npm run preview    # Preview production build
```

---

## 4. ESLint Configuration

### Files
- **`eslint.config.js`** - Current ESLint configuration
- **`eslint.config.advanced.js`** - Extended configuration options

### Current Rules
```
✅ no-explicit-any: Error
✅ no-unused-vars: Error
✅ prefer-const: Error
✅ no-var: Error
✅ eqeqeq: Always (== forbidden)
✅ react-refresh/only-export-components: Warn
```

### Usage
```bash
npm run lint       # Check code quality
npm run lint --fix # Auto-fix issues
```

---

## 5. Environment Variables

### File: `.env`

```
VITE_API_URL=/api
```

### Typing: `src/vite-env.d.ts`
```typescript
interface ImportMetaEnv {
  readonly VITE_API_URL: string;
}
```

---

## 6. Build Pipeline Overview

### Development Mode (`npm run dev`)
```
Source Code (.ts, .tsx)
        ↓
   TypeScript Check (tsc)
        ↓
   React Compiler (Babel)
        ↓
   Vite Dev Server
        ↓
   Browser (Hot Module Reload)
```

### Production Build (`npm run build`)
```
Source Code (.ts, .tsx)
        ↓
   TypeScript Compilation (tsc -b)
        ↓
   React Compiler (Babel)
        ↓
   Vite Build & Minification
        ↓
   dist/ (Production Assets)
```

---

## 7. Performance Optimizations

### React Compiler
- Automatic memoization of expensive computations
- Reduced unnecessary re-renders
- Optimized hook dependencies

### Code Splitting (Vite)
- Dynamic imports for lazy loading
- Automatic chunk splitting
- Tree-shaking unused code

### TypeScript
- Type-aware optimization
- Early error detection
- Faster rebuild with incremental compilation

---

## 8. Configuration Best Practices

### TypeScript
- ✅ Use `type` imports for types only: `import type { User } from '...'`
- ✅ Avoid `any`: Use `unknown` or specific types
- ✅ Enable strict mode
- ✅ Use branded types for domain concepts

### React
- ✅ Functional components only
- ✅ Use React.memo for expensive components
- ✅ Lazy load routes with React.lazy()
- ✅ Let React Compiler handle memoization

### Babel
- ✅ React Compiler enabled in dev & prod
- ✅ Automatic JSX transform
- ✅ TypeScript preset for .ts/.tsx files

### Vite
- ✅ API proxy configured for /api routes
- ✅ Fast refresh enabled
- ✅ Source maps in dev mode
- ✅ Code splitting in production

---

## 9. Debugging & Troubleshooting

### Type Errors
```bash
npm run build      # Full type check
# or
npx tsc --noEmit   # Type check only
```

### Compiler Issues
Check `compiler.config.js` for target and runtime settings.

### Performance Profiling
```bash
npm run preview    # Preview optimized build
# Use Chrome DevTools > Performance tab
```

---

## 10. Using Strict TypeScript Mode

To enable the strict configuration:

```bash
# Option 1: Use tsconfig.strict.json
cp tsconfig.strict.json tsconfig.app.json

# Option 2: Manually enable in tsconfig.app.json
"strict": true,
"strictNullChecks": true,
"noImplicitAny": true,
```

---

## Summary

| Component | Status | Config File |
|-----------|--------|-------------|
| React Compiler | ✅ Enabled | babel.config.js, .babelrc.json |
| TypeScript | ✅ Strict | tsconfig.app.json |
| ESLint | ✅ Configured | eslint.config.js |
| Vite | ✅ Optimized | vite.config.ts |
| Environment | ✅ Typed | .env, vite-env.d.ts |

**All systems ready for development and production!**
