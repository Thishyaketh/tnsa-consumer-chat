#!/usr/bin/env node

/**
 * Test script to verify the specific fixes requested
 * Run with: node test-fixes.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Testing Specific Fixes...\n');

// Test 1: Check if thinking time persistence is implemented
const checkThinkingTimePersistence = () => {
  console.log('1. Checking thinking time persistence...');
  
  const contextPath = path.join(__dirname, 'src/contexts/ChatContext.tsx');
  const messageBubblePath = path.join(__dirname, 'src/components/MessageBubble.tsx');
  
  if (fs.existsSync(contextPath) && fs.existsSync(messageBubblePath)) {
    const contextContent = fs.readFileSync(contextPath, 'utf8');
    const bubbleContent = fs.readFileSync(messageBubblePath, 'utf8');
    
    const hasThinkingTimeField = contextContent.includes('thinkingTime?:');
    const hasUpdateMethod = contextContent.includes('updateMessageThinkingTime');
    const usesPersistentTime = bubbleContent.includes('message.thinkingTime');
    
    if (hasThinkingTimeField && hasUpdateMethod && usesPersistentTime) {
      console.log('   ✅ Thinking time persistence implemented');
      return true;
    } else {
      console.log('   ❌ Thinking time persistence missing components');
      if (!hasThinkingTimeField) console.log('     - Missing thinkingTime field in Message interface');
      if (!hasUpdateMethod) console.log('     - Missing updateMessageThinkingTime method');
      if (!usesPersistentTime) console.log('     - Not using persistent thinking time in MessageBubble');
    }
  }
  
  return false;
};

// Test 2: Check if multiline input is fixed
const checkMultilineInputFix = () => {
  console.log('\n2. Checking multiline input fix...');
  
  const inputPath = path.join(__dirname, 'src/components/ChatInput.tsx');
  
  if (fs.existsSync(inputPath)) {
    const inputContent = fs.readFileSync(inputPath, 'utf8');
    
    const hasDynamicBorderRadius = inputContent.includes('rounded-2xl') && inputContent.includes('rounded-full');
    const hasImprovedResize = inputContent.includes('scrollHeight') && inputContent.includes('lineHeight');
    const hasWordWrap = inputContent.includes('wordWrap') || inputContent.includes('overflowWrap');
    
    if (hasDynamicBorderRadius && hasImprovedResize && hasWordWrap) {
      console.log('   ✅ Multiline input improvements implemented');
      return true;
    } else {
      console.log('   ❌ Multiline input improvements missing');
      if (!hasDynamicBorderRadius) console.log('     - Missing dynamic border radius');
      if (!hasImprovedResize) console.log('     - Missing improved resize logic');
      if (!hasWordWrap) console.log('     - Missing word wrap styles');
    }
  }
  
  return false;
};

// Test 3: Check if enhanced markdown rendering is implemented
const checkEnhancedMarkdown = () => {
  console.log('\n3. Checking enhanced markdown rendering...');
  
  const codeBlockPath = path.join(__dirname, 'src/components/CodeBlock.tsx');
  const cssPath = path.join(__dirname, 'src/app/globals.css');
  
  if (fs.existsSync(codeBlockPath) && fs.existsSync(cssPath)) {
    const codeBlockContent = fs.readFileSync(codeBlockPath, 'utf8');
    const cssContent = fs.readFileSync(cssPath, 'utf8');
    
    const hasEnhancedParser = codeBlockContent.includes('parseMarkdown');
    const hasFormulaSupport = codeBlockContent.includes('\\$\\$') || codeBlockContent.includes('LaTeX');
    const hasHeaderSupport = codeBlockContent.includes('### ') || codeBlockContent.includes('h3 class');
    const hasListSupport = codeBlockContent.includes('list-decimal') || codeBlockContent.includes('<li');
    const hasEnhancedCSS = cssContent.includes('prose h1') && cssContent.includes('math-');
    
    let score = 0;
    if (hasEnhancedParser) score++;
    if (hasFormulaSupport) score++;
    if (hasHeaderSupport) score++;
    if (hasListSupport) score++;
    if (hasEnhancedCSS) score++;
    
    if (score >= 4) {
      console.log('   ✅ Enhanced markdown rendering implemented');
      console.log(`     - Features implemented: ${score}/5`);
      return true;
    } else {
      console.log('   ❌ Enhanced markdown rendering incomplete');
      console.log(`     - Features implemented: ${score}/5`);
      if (!hasEnhancedParser) console.log('     - Missing enhanced markdown parser');
      if (!hasFormulaSupport) console.log('     - Missing formula support');
      if (!hasHeaderSupport) console.log('     - Missing header support');
      if (!hasListSupport) console.log('     - Missing list support');
      if (!hasEnhancedCSS) console.log('     - Missing enhanced CSS styles');
    }
  }
  
  return false;
};

// Test 4: Check if code block styling is improved
const checkCodeBlockStyling = () => {
  console.log('\n4. Checking code block styling improvements...');
  
  const codeBlockPath = path.join(__dirname, 'src/components/CodeBlock.tsx');
  
  if (fs.existsSync(codeBlockPath)) {
    const content = fs.readFileSync(codeBlockPath, 'utf8');
    
    const hasTrafficLights = content.includes('bg-red-500') && content.includes('bg-yellow-500') && content.includes('bg-green-500');
    const hasImprovedCopy = content.includes('✓ Copied!');
    const hasShadow = content.includes('shadow-lg');
    const hasLanguageDisplay = content.includes('language-${language}');
    
    if (hasTrafficLights && hasImprovedCopy && hasShadow) {
      console.log('   ✅ Code block styling improvements implemented');
      return true;
    } else {
      console.log('   ❌ Code block styling improvements missing');
      if (!hasTrafficLights) console.log('     - Missing traffic light indicators');
      if (!hasImprovedCopy) console.log('     - Missing improved copy feedback');
      if (!hasShadow) console.log('     - Missing shadow effects');
    }
  }
  
  return false;
};

// Test 5: Check if performance optimizations are maintained
const checkPerformanceOptimizations = () => {
  console.log('\n5. Checking performance optimizations...');
  
  const components = [
    'src/components/MessageBubble.tsx',
    'src/components/ChatInput.tsx',
    'src/components/CodeBlock.tsx'
  ];
  
  let optimizedComponents = 0;
  
  components.forEach(component => {
    const filePath = path.join(__dirname, component);
    if (fs.existsSync(filePath)) {
      const content = fs.readFileSync(filePath, 'utf8');
      
      const hasMemo = content.includes('memo(') || content.includes('useMemo');
      const hasCallback = content.includes('useCallback');
      
      if (hasMemo || hasCallback) {
        optimizedComponents++;
      }
    }
  });
  
  if (optimizedComponents >= 2) {
    console.log('   ✅ Performance optimizations maintained');
    console.log(`     - Optimized components: ${optimizedComponents}/${components.length}`);
    return true;
  } else {
    console.log('   ❌ Performance optimizations need attention');
    console.log(`     - Optimized components: ${optimizedComponents}/${components.length}`);
  }
  
  return false;
};

// Run all tests
const runTests = () => {
  const results = {
    thinkingTime: checkThinkingTimePersistence(),
    multilineInput: checkMultilineInputFix(),
    markdownRendering: checkEnhancedMarkdown(),
    codeBlockStyling: checkCodeBlockStyling(),
    performance: checkPerformanceOptimizations()
  };
  
  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log(`\n📊 Fix Results: ${passedTests}/${totalTests} fixes implemented`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All requested fixes have been implemented!');
    console.log('\n✨ Your chat application now has:');
    console.log('   • Persistent thinking time in chat history');
    console.log('   • Improved multiline text input handling');
    console.log('   • Enhanced markdown and formula rendering');
    console.log('   • Better code block styling with traffic lights');
    console.log('   • Maintained performance optimizations');
  } else {
    console.log('⚠️  Some fixes may need additional work. Please review the failed tests above.');
  }
  
  return passedTests === totalTests;
};

// Show usage examples
const showUsageExamples = () => {
  console.log('\n💡 Usage Examples:');
  console.log('\n📝 Markdown Support:');
  console.log('   # Header 1');
  console.log('   ## Header 2');
  console.log('   **Bold text**');
  console.log('   *Italic text*');
  console.log('   `inline code`');
  console.log('   - List item');
  console.log('   1. Numbered item');
  console.log('   > Blockquote');
  console.log('   [Link](https://example.com)');
  
  console.log('\n🧮 Formula Support:');
  console.log('   Inline: $E = mc^2$');
  console.log('   Block: $$\\int_{-\\infty}^{\\infty} e^{-x^2} dx = \\sqrt{\\pi}$$');
  
  console.log('\n💭 Thinking Time:');
  console.log('   - Now persists when you reload chat history');
  console.log('   - Shows "Thought for 3s" instead of resetting');
  
  console.log('\n📝 Multiline Input:');
  console.log('   - Automatically adjusts border radius');
  console.log('   - Better text wrapping and sizing');
  console.log('   - Smooth transitions between single/multi-line');
};

// Main execution
const success = runTests();
showUsageExamples();

process.exit(success ? 0 : 1);