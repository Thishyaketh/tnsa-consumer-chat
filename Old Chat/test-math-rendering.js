#!/usr/bin/env node

/**
 * Test script to verify math rendering is working
 * Run with: node test-math-rendering.js
 */

const fs = require('fs');
const path = require('path');

console.log('🧮 Testing Math Rendering Implementation...\n');

// Test 1: Check if KaTeX is properly installed
const checkKaTeXInstallation = () => {
  console.log('1. Checking KaTeX installation...');
  
  const packagePath = path.join(__dirname, 'package.json');
  
  if (fs.existsSync(packagePath)) {
    const packageContent = fs.readFileSync(packagePath, 'utf8');
    const packageJson = JSON.parse(packageContent);
    
    const hasKatex = packageJson.dependencies && packageJson.dependencies.katex;
    const hasKatexTypes = packageJson.dependencies && packageJson.dependencies['@types/katex'];
    
    if (hasKatex && hasKatexTypes) {
      console.log('   ✅ KaTeX packages installed');
      console.log(`   - katex: ${packageJson.dependencies.katex}`);
      console.log(`   - @types/katex: ${packageJson.dependencies['@types/katex']}`);
      return true;
    } else {
      console.log('   ❌ KaTeX packages missing');
      if (!hasKatex) console.log('     - Missing katex package');
      if (!hasKatexTypes) console.log('     - Missing @types/katex package');
    }
  }
  
  return false;
};

// Test 2: Check if MathRenderer component exists and is properly implemented
const checkMathRenderer = () => {
  console.log('\n2. Checking MathRenderer component...');
  
  const mathRendererPath = path.join(__dirname, 'src/components/MathRenderer.tsx');
  
  if (fs.existsSync(mathRendererPath)) {
    const content = fs.readFileSync(mathRendererPath, 'utf8');
    
    const hasKatexImport = content.includes('katex') || content.includes('import(\'katex\')');
    const hasDisplayMode = content.includes('displayMode');
    const hasErrorHandling = content.includes('throwOnError: false');
    const hasMacros = content.includes('macros');
    
    let score = 0;
    if (hasKatexImport) score++;
    if (hasDisplayMode) score++;
    if (hasErrorHandling) score++;
    if (hasMacros) score++;
    
    if (score >= 3) {
      console.log('   ✅ MathRenderer component properly implemented');
      console.log(`     - Features: ${score}/4`);
      return true;
    } else {
      console.log('   ❌ MathRenderer component incomplete');
      console.log(`     - Features: ${score}/4`);
      if (!hasKatexImport) console.log('     - Missing KaTeX import');
      if (!hasDisplayMode) console.log('     - Missing display mode support');
      if (!hasErrorHandling) console.log('     - Missing error handling');
      if (!hasMacros) console.log('     - Missing macro support');
    }
  } else {
    console.log('   ❌ MathRenderer component not found');
  }
  
  return false;
};

// Test 3: Check if CodeBlock component uses MathRenderer
const checkCodeBlockIntegration = () => {
  console.log('\n3. Checking CodeBlock integration...');
  
  const codeBlockPath = path.join(__dirname, 'src/components/CodeBlock.tsx');
  
  if (fs.existsSync(codeBlockPath)) {
    const content = fs.readFileSync(codeBlockPath, 'utf8');
    
    const importsMathRenderer = content.includes('import MathRenderer');
    const usesMathRenderer = content.includes('<MathRenderer');
    const hasMarkdownWithMath = content.includes('MarkdownWithMath');
    const handlesMathSyntax = content.includes('\\$\\$') || content.includes('$');
    
    let score = 0;
    if (importsMathRenderer) score++;
    if (usesMathRenderer) score++;
    if (hasMarkdownWithMath) score++;
    if (handlesMathSyntax) score++;
    
    if (score >= 3) {
      console.log('   ✅ CodeBlock properly integrated with math rendering');
      console.log(`     - Features: ${score}/4`);
      return true;
    } else {
      console.log('   ❌ CodeBlock integration incomplete');
      console.log(`     - Features: ${score}/4`);
      if (!importsMathRenderer) console.log('     - Missing MathRenderer import');
      if (!usesMathRenderer) console.log('     - Not using MathRenderer component');
      if (!hasMarkdownWithMath) console.log('     - Missing MarkdownWithMath component');
      if (!handlesMathSyntax) console.log('     - Not handling math syntax');
    }
  } else {
    console.log('   ❌ CodeBlock component not found');
  }
  
  return false;
};

// Test 4: Check if KaTeX CSS is imported
const checkKaTeXCSS = () => {
  console.log('\n4. Checking KaTeX CSS import...');
  
  const layoutPath = path.join(__dirname, 'src/app/layout.tsx');
  const globalCSSPath = path.join(__dirname, 'src/app/globals.css');
  
  let hasKatexCSS = false;
  
  if (fs.existsSync(layoutPath)) {
    const layoutContent = fs.readFileSync(layoutPath, 'utf8');
    if (layoutContent.includes('katex/dist/katex.min.css')) {
      console.log('   ✅ KaTeX CSS imported in layout');
      hasKatexCSS = true;
    }
  }
  
  if (fs.existsSync(globalCSSPath)) {
    const cssContent = fs.readFileSync(globalCSSPath, 'utf8');
    if (cssContent.includes('.katex')) {
      console.log('   ✅ KaTeX styles found in globals.css');
      hasKatexCSS = true;
    }
  }
  
  if (!hasKatexCSS) {
    console.log('   ❌ KaTeX CSS not properly imported');
  }
  
  return hasKatexCSS;
};

// Test 5: Check if build is successful
const checkBuildSuccess = () => {
  console.log('\n5. Checking if project builds successfully...');
  
  const { execSync } = require('child_process');
  
  try {
    console.log('   Building project...');
    execSync('npm run build', { stdio: 'pipe', cwd: __dirname });
    console.log('   ✅ Project builds successfully');
    return true;
  } catch (error) {
    console.log('   ❌ Build failed');
    console.log('   Error:', error.message);
    return false;
  }
};

// Run all tests
const runTests = () => {
  const results = {
    katexInstallation: checkKaTeXInstallation(),
    mathRenderer: checkMathRenderer(),
    codeBlockIntegration: checkCodeBlockIntegration(),
    katexCSS: checkKaTeXCSS(),
    buildSuccess: checkBuildSuccess()
  };
  
  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log(`\n📊 Math Rendering Test Results: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 Math rendering is properly implemented!');
    console.log('\n✨ Your chat application now supports:');
    console.log('   • Inline math: $E = mc^2$');
    console.log('   • Block math: $$\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$');
    console.log('   • Complex formulas with fractions, summations, integrals');
    console.log('   • Error handling for invalid LaTeX');
    console.log('   • Proper styling and dark theme integration');
  } else {
    console.log('⚠️  Some math rendering features may not work correctly.');
  }
  
  return passedTests === totalTests;
};

// Show example formulas to test
const showExampleFormulas = () => {
  console.log('\n🧮 Test these formulas in your chat:');
  console.log('\n📐 Basic Math:');
  console.log('   $x^2 + y^2 = z^2$');
  console.log('   $E = mc^2$');
  console.log('   $\\pi = 3.14159...$');
  
  console.log('\n🔢 Advanced Math:');
  console.log('   $$\\sum_{n=1}^{\\infty} \\frac{1}{n^2} = \\frac{\\pi^2}{6}$$');
  console.log('   $$\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}$$');
  console.log('   $$\\frac{d}{dx}\\left(\\frac{x^n}{n}\\right) = x^{n-1}$$');
  
  console.log('\n🔬 Complex Formulas:');
  console.log('   $$\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$$');
  console.log('   $$\\lim_{x \\to \\infty} \\frac{1}{x} = 0$$');
  console.log('   $$\\nabla \\cdot \\vec{F} = \\frac{\\partial F_x}{\\partial x} + \\frac{\\partial F_y}{\\partial y}$$');
};

// Main execution
const success = runTests();
showExampleFormulas();

console.log('\n🚀 Next Steps:');
console.log('   1. Start the development server: npm run dev');
console.log('   2. Open http://localhost:3001 in your browser');
console.log('   3. Create a new chat and test the math formulas above');
console.log('   4. Verify that formulas render as proper mathematical notation');

process.exit(success ? 0 : 1);