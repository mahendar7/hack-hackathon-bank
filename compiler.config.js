/**
 * React Compiler Configuration
 * 
 * The React Compiler is a build-time only tool that automatically optimizes React code.
 * It analyzes your components and automatically memoizes values and functions to reduce
 * re-renders and improve performance.
 * 
 * Target: React 19 (automatically handles React features)
 * Runtime: Babel plugin transpiles to optimized code
 */

export default {
  // Optimization target
  target: '19',
  
  // Runtime module for compiler utilities
  runtimeModule: 'react/compiler-runtime',
  
  // Enable detailed error reporting during compilation
  debugModules: false,
  
  // Skip compilation for specific files if needed (defaults to false)
  skip: false,
};
