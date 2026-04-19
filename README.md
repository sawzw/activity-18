# Activity 18: Performance & Testing - Discovery Challenge

## 🎯 Learning Objectives

By completing this activity, you will:
- Optimize React Native app performance using industry best practices
- Implement performance monitoring to identify bottlenecks
- Write automated tests using Jest and Testing Library
- Demonstrate professional quality assurance techniques for portfolio projects

## 🚀 Getting Started (See Results in 30 Seconds!)

### Installation

```bash
# Install dependencies
npm install --legacy-peer-deps

# Start the development server
npm start
```

**What You'll Experience:**
1. **First 30 seconds**: Launch the app and notice it's SLOW - scrolling is laggy, components flicker
2. **After your optimizations**: Butter-smooth 60 FPS scrolling, instant interactions, professional-grade performance!

This activity transforms a working-but-slow app into a production-ready, well-tested portfolio piece.

### 🎯 What's Already Working

✅ **Fully Functional:**
- Product catalog with 100 items
- Filter buttons (All, In Stock, Out of Stock)
- Product cards with images, prices, ratings
- Tap-to-select interaction
- Total value calculation

⚠️ **Needs Optimization (Your TODOs):**
- Scrolling is laggy (30-40 FPS) ← You'll fix this!
- Components re-render unnecessarily ← You'll optimize!
- Calculations run on every render ← You'll memoize!
- No automated tests ← You'll write tests!

**Goal:** Transform this working-but-slow app into a production-ready, well-tested portfolio piece!

### Running Tests

```bash
# Run all tests
npm test

# Run tests in watch mode (auto-rerun on changes)
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 📋 Tasks to Complete

### Part 1: Performance Optimization (30 minutes)

#### Task 1.1: Optimize ProductCard Component (Easy)
**File**: `App.js` (line ~26)

The `ProductCard` component re-renders unnecessarily every time the parent updates. Fix this:

```javascript
// TODO: Wrap ProductCard with React.memo()
const ProductCard = React.memo(({ product, onPress }) => {
  // Component code...
});
```

**Success Criteria:**
- ProductCard is wrapped with React.memo()
- Component only re-renders when props change

**Why**: React.memo prevents re-renders when props haven't changed, improving list scrolling performance.

---

#### Task 1.2: Add Performance Monitoring (Easy)
**File**: `App.js` (line ~29 and ~60)

Add performance monitoring to measure component render times:

```javascript
const ProductCard = React.memo(({ product, onPress }) => {
  console.time(`ProductCard-${product.id}`);

  // Component JSX...

  console.timeEnd(`ProductCard-${product.id}`);
  return <TouchableOpacity>...</TouchableOpacity>;
});
```

**Success Criteria:**
- Console logs show render times for each card
- Render times are `<5ms` after optimizations

**Expected Output**: Console logs showing render times (should be `<5ms` after optimizations).

---

#### Task 1.3: Optimize Image Loading (Easy)
**File**: `App.js` (line ~35)

Add image optimization props to reduce memory usage:

```javascript
<Image
  source={{ uri: product.image }}
  style={styles.image}
  resizeMode="cover"
  defaultSource={require('./assets/placeholder.png')} // Optional: add placeholder
/>
```

**Success Criteria:**
- resizeMode prop added to all Images
- Images load smoothly without memory spikes

**Why**: Proper resizeMode and placeholders improve perceived performance.

---

#### Task 1.4: Memoize Filtered Products (Medium)
**File**: `App.js` (line ~79)

The `filteredProducts` calculation runs on every render. Use `useMemo` to cache results:

```javascript
import { useMemo } from 'react';

const filteredProducts = useMemo(() => {
  return products.filter((product) => {
    if (filter === 'inStock') return product.inStock;
    if (filter === 'outOfStock') return !product.inStock;
    return true;
  });
}, [products, filter]); // Only recalculate when products or filter changes
```

**Success Criteria:**
- filteredProducts wrapped in useMemo
- Dependencies array includes [products, filter]
- Filtering only runs when filter or products change

**Why**: Prevents unnecessary filtering on every render, especially important for large datasets.

---

#### Task 1.5: Memoize Total Value Calculation (Medium)
**File**: `App.js` (line ~88)

The `totalValue` calculation is expensive and runs on every render:

```javascript
const totalValue = useMemo(() => {
  return filteredProducts.reduce(
    (sum, product) => sum + parseFloat(product.price),
    0
  );
}, [filteredProducts]);
```

**Success Criteria:**
- totalValue wrapped in useMemo
- Calculation only runs when filteredProducts changes
- Total displays correctly for all filter states

**Why**: Aggregation operations can be expensive for large arrays.

---

#### Task 1.6: Optimize FlatList (Hard)
**File**: `App.js` (line ~138)

Add performance props to the FlatList for smooth scrolling:

```javascript
<FlatList
  data={filteredProducts}
  renderItem={renderProduct}
  keyExtractor={(item) => item.id}
  contentContainerStyle={styles.list}
  // Performance optimizations:
  removeClippedSubviews={true}
  maxToRenderPerBatch={10}
  updateCellsBatchingPeriod={50}
  initialNumToRender={10}
  windowSize={10}
  getItemLayout={(data, index) => ({
    length: 104, // Card height (80 + 12 padding + 12 margin)
    offset: 104 * index,
    index,
  })}
/>
```

**Success Criteria:**
- All 6 performance props added to FlatList
- getItemLayout matches actual card height (104px)
- Scrolling is smooth at 55+ FPS
- No visual glitches during fast scrolling

**Why**: These props tell React Native to:
- Unmount off-screen components (`removeClippedSubviews`)
- Render items in smaller batches (`maxToRenderPerBatch`)
- Skip expensive layout calculations (`getItemLayout`)

---

### Part 2: Automated Testing (30 minutes)

#### Task 2.1: Create Test File (Medium)

Create a new file: `__tests__/App.test.js`

```javascript
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import App from '../App';

describe('Activity 18: Quality Assurance', () => {
  // Your tests go here
});
```

**Success Criteria:**
- Test file created in correct location
- Imports are correct
- Test suite runs without errors

---

#### Task 2.2: Write Component Render Test (Medium)

Test that the app renders without crashing:

```javascript
it('renders without crashing', () => {
  const { getByText } = render(<App />);
  expect(getByText('Quality Assurance Demo')).toBeTruthy();
});

it('shows loading state initially', () => {
  const { getByText } = render(<App />);
  expect(getByText('Loading Products...')).toBeTruthy();
});
```

**Success Criteria:**
- Both tests pass
- Tests verify correct text appears
- Loading state is tested

---

#### Task 2.3: Test Filter Functionality (Medium)

Test that filter buttons work correctly:

```javascript
it('filters products by stock status', async () => {
  const { getByText, queryAllByText } = render(<App />);

  // Wait for products to load
  await waitFor(() => {
    expect(queryAllByText(/Product \d+/).length).toBeGreaterThan(0);
  });

  // Tap "In Stock" filter
  fireEvent.press(getByText('In Stock'));

  // TODO: Verify that only in-stock products are shown
  // HINT: Count visible product cards and check their stock status
});
```

**Success Criteria:**
- Test waits for async data loading
- Filter button press is simulated
- Filtered results are verified

---

#### Task 2.4: Test Product Interaction (Medium)

Test that tapping a product calls the handler:

```javascript
it('calls handleProductPress when product is tapped', async () => {
  const { queryAllByText } = render(<App />);

  // Wait for products to load
  await waitFor(() => {
    expect(queryAllByText(/Product \d+/).length).toBeGreaterThan(0);
  });

  // Mock console.log to verify it was called
  const consoleSpy = jest.spyOn(console, 'log');

  // Tap first product
  const firstProduct = queryAllByText(/Product \d+/)[0];
  fireEvent.press(firstProduct.parent);

  // Verify console.log was called
  expect(consoleSpy).toHaveBeenCalledWith(
    'Product pressed:',
    expect.stringContaining('Product')
  );

  consoleSpy.mockRestore();
});
```

**Success Criteria:**
- Product tap is simulated
- Console spy verifies handler was called
- Test cleans up mocks properly

---

#### Task 2.5: Run Your Tests (Medium)

```bash
# Run tests
npm test

# Expected output:
# PASS  __tests__/App.test.js
#   Activity 18: Quality Assurance
#     ✓ renders without crashing (XX ms)
#     ✓ shows loading state initially (XX ms)
#     ✓ filters products by stock status (XX ms)
#     ✓ calls handleProductPress when product is tapped (XX ms)
#
# Test Suites: 1 passed, 1 total
# Tests:       4 passed, 4 total
```

**Success Criteria:**
- All 4 tests pass
- No console errors
- Test coverage >80%

---

## 📊 Performance Benchmarks

After completing all optimizations, your app should meet these benchmarks:

| Metric | Before Optimization | After Optimization | Target |
|--------|---------------------|-------------------|--------|
| ProductCard render | 15-25ms | 2-5ms | `<10ms` |
| Initial load time | 2-3s | 1-1.5s | `<2s` |
| Scroll FPS | 30-45fps | 55-60fps | >55fps |
| Test coverage | 0% | 80%+ | >80% |

---

## 🚀 Extension Challenges

For students who want to go beyond:

### Challenge 1: Visual Performance Metrics (Advanced)
Add a performance dashboard showing:
- Real-time FPS counter
- Render count per component
- Memory usage tracker
- Network request timing

### Challenge 2: Comprehensive Test Coverage (Advanced)
Expand test suite to 95%+ coverage:
- Test error boundaries
- Test loading states and race conditions
- Test complex user flows (filter → select → navigate)
- Add visual regression tests with snapshot testing

### Challenge 3: Production Performance Budget (Expert)
Implement performance budgets:
- Set maximum render time thresholds
- Add automated performance testing in CI/CD
- Create performance regression alerts
- Document performance optimization decisions

**Show in Portfolio:** Create a "Performance Optimization Case Study" document showing before/after metrics, explaining each optimization decision and its impact.

---

## 🎓 What You Learned

### Performance Skills
- **React.memo**: Prevent unnecessary component re-renders
- **useMemo**: Cache expensive calculations
- **FlatList optimization**: Configure for smooth scrolling with large datasets
- **Performance monitoring**: Measure and identify bottlenecks
- **Image optimization**: Reduce memory usage and improve perceived speed

### Testing Skills
- **Jest setup**: Configure testing environment for React Native
- **Component testing**: Test UI components render correctly
- **Interaction testing**: Verify user interactions trigger expected behavior
- **Async testing**: Handle loading states and data fetching
- **Test coverage**: Measure and improve code coverage

### Professional Practices
- **Quality = Speed + Reliability**: Both matter for portfolio projects
- **Measure before optimizing**: Use performance monitoring to find real issues
- **Write tests as you code**: Don't wait until the end
- **Document optimizations**: Help reviewers understand your decisions

---

## 💡 Portfolio Tips

When showcasing this project:

1. **Demonstrate Performance Impact**
   - Show before/after FPS measurements
   - Highlight render time improvements
   - Explain why each optimization matters

2. **Show Test Coverage**
   - Run `npm run test:coverage` and screenshot the report
   - Explain which tests cover critical user paths
   - Discuss trade-offs (what not to test)

3. **Explain Decisions**
   - Why use React.memo here but not there?
   - When is useMemo worth the memory overhead?
   - How did you choose FlatList performance settings?

4. **Connect to Real Projects**
   - "I applied these techniques in my Photo Gallery app to handle 1000+ images"
   - "Testing caught 3 bugs before my demo presentation"
   - "Performance monitoring helped me identify a memory leak in production"

---

## 🚨 Common Issues

### "Tests are failing with import errors"
- Make sure you installed dependencies: `npm install --legacy-peer-deps`
- Check that `jest-expo` is in your `devDependencies`

### "Performance monitoring shows no improvement"
- Make sure you wrapped ProductCard with `React.memo()`
- Verify `useMemo` dependencies array includes all variables used inside
- Check FlatList props are correctly applied

### "FlatList still scrolls slowly"
- Test on a real device (simulators have different performance)
- Reduce `maxToRenderPerBatch` if rendering is slow
- Verify `getItemLayout` height matches actual card height

---

## 📚 Next Steps

After completing this activity:
1. Apply these optimizations to your portfolio projects
2. Add automated tests to your existing apps
3. Create a "Quality Assurance" section in your portfolio
4. Practice explaining performance trade-offs in technical interviews

---

## 🎯 Submission Checklist

Before submitting, ensure:
- [ ] All 6 performance optimizations completed
- [ ] Performance monitoring shows `<10ms` render times
- [ ] All 4 automated tests written and passing
- [ ] Test coverage >80% (run `npm run test:coverage`)
- [ ] App scrolls smoothly at 55+ FPS
- [ ] README documents your optimizations and results

---

**Need Help?** Review Concept 18: Performance and Testing, or ask in the course discussion forum!
