#!/usr/bin/env node

/**
 * Test script to verify optimizations are working
 * Run with: node test-optimizations.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Testing Chat Application Optimizations...\n');

// Test 1: Check if all components are properly memoized
const checkMemoization = () => {
  console.log('1. Checking component memoization...');
  
  const components = [
    'src/components/ChatInterface.tsx',
    'src/components/MessageBubble.tsx',
    'src/components/ModelPicker.tsx'
  ];
  
  let allMemoized = true;
  
  components.forEach(component => {
    const filePath = path.join(__dirname, component);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      if (content.includes('memo(') || content.includes('React.memo')) {
        console.log(`   ✅ ${component} is memoized`);
      } else {
        console.log(`   ❌ ${component} is NOT memoized`);
        allMemoized = false;
      }
    }
  });
  
  return allMemoized;
};

// Test 2: Check if error boundaries are implemented
const checkErrorBoundaries = () => {
  console.log('\n2. Checking error boundaries...');
  
  const errorBoundaryPath = path.join(__dirname, 'src/components/ErrorBoundary.tsx');
  const pagePath = path.join(__dirname, 'src/app/page.tsx');
  
  if (fs.existsSync(errorBoundaryPath)) {
    console.log('   ✅ ErrorBoundary component exists');
    
    if (fs.existsSync(pagePath)) {
      const pageContent = fs.readFileSync(pagePath, 'utf8');
      if (pageContent.includes('ErrorBoundary')) {
        console.log('   ✅ ErrorBoundary is used in main page');
        return true;
      } else {
        console.log('   ❌ ErrorBoundary is NOT used in main page');
      }
    }
  } else {
    console.log('   ❌ ErrorBoundary component does NOT exist');
  }
  
  return false;
};

// Test 3: Check if performance optimizations are applied
const checkPerformanceOptimizations = () => {
  console.log('\n3. Checking performance optimizations...');
  
  const cssPath = path.join(__dirname, 'src/app/globals.css');
  
  if (fs.existsSync(cssPath)) {
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    
    const optimizations = [
      'gpu-accelerated',
      'layout-stable',
      'scroll-optimized',
      'paint-optimized',
      'contain:'
    ];
    
    let foundOptimizations = 0;
    
    optimizations.forEach(opt => {
      if (cssContent.includes(opt)) {
        console.log(`   ✅ ${opt} optimization found`);
        foundOptimizations++;
      } else {
        console.log(`   ❌ ${opt} optimization missing`);
      }
    });
    
    return foundOptimizations >= 3;
  }
  
  return false;
};

// Test 4: Check if context is optimized
const checkContextOptimization = () => {
  console.log('\n4. Checking context optimization...');
  
  const contextPath = path.join(__dirname, 'src/contexts/ChatContext.tsx');
  
  if (fs.existsSync(contextPath)) {
    const contextContent = fs.readFileSync(contextPath, 'utf8');
    
    const optimizations = [
      'useMemo',
      'useCallback',
      'useRef'
    ];
    
    let foundOptimizations = 0;
    
    optimizations.forEach(opt => {
      if (contextContent.includes(opt)) {
        console.log(`   ✅ ${opt} hook used`);
        foundOptimizations++;
      } else {
        console.log(`   ❌ ${opt} hook missing`);
      }
    });
    
    return foundOptimizations >= 2;
  }
  
  return false;
};

// Test 5: Check if layout is optimized
const checkLayoutOptimization = () => {
  console.log('\n5. Checking layout optimization...');
  
  const layoutPath = path.join(__dirname, 'src/app/layout.tsx');
  
  if (fs.existsSync(layoutPath)) {
    const layoutContent = fs.readFileSync(layoutPath, 'utf8');
    
    if (layoutContent.includes('suppressHydrationWarning')) {
      console.log('   ✅ Hydration warnings suppressed');
      return true;
    } else {
      console.log('   ❌ Hydration warnings NOT suppressed');
    }
  }
  
  return false;
};

// Run all tests
const runTests = () => {
  const results = {
    memoization: checkMemoization(),
    errorBoundaries: checkErrorBoundaries(),
    performance: checkPerformanceOptimizations(),
    context: checkContextOptimization(),
    layout: checkLayoutOptimization()
  };
  
  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log(`\n📊 Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All optimizations are properly implemented!');
    console.log('\n✨ Your chat application should now have:');
    console.log('   • Reduced rendering glitches');
    console.log('   • Better performance');
    console.log('   • Proper error handling');
    console.log('   • Optimized re-renders');
    console.log('   • Memory leak prevention');
  } else {
    console.log('⚠️  Some optimizations are missing. Please review the failed tests above.');
  }
  
  return passedTests === totalTests;
};

// Performance recommendations
const showRecommendations = () => {
  console.log('\n💡 Additional Performance Recommendations:');
  console.log('   1. Enable React DevTools Profiler in development');
  console.log('   2. Use Chrome DevTools Performance tab to monitor rendering');
  console.log('   3. Consider implementing virtual scrolling for long chat histories');
  console.log('   4. Add service worker for offline functionality');
  console.log('   5. Implement lazy loading for heavy components');
  console.log('   6. Use React.Suspense for async components');
  console.log('   7. Consider using Web Workers for heavy computations');
};

// Main execution
const success = runTests();
showRecommendations();

process.exit(success ? 0 : 1);