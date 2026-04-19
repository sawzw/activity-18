import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
} from 'react-native';

// Generate mock product data
const generateProducts = (count) => {
  return Array.from({ length: count }, (_, index) => ({
    id: `product-${index}`,
    name: `Product ${index + 1}`,
    description: `This is a detailed description for product ${index + 1}. It includes features, benefits, and specifications.`,
    price: (Math.random() * 100 + 10).toFixed(2),
    rating: (Math.random() * 2 + 3).toFixed(1),
    image: `https://picsum.photos/200/200?random=${index}`,
    inStock: Math.random() > 0.2,
  }));
};

// FPS Counter Component
// Shows real-time performance metrics
const FPSCounter = () => {
  const [fps, setFps] = useState(60);

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();

    const measureFPS = () => {
      frameCount++;
      const currentTime = performance.now();

      if (currentTime >= lastTime + 1000) {
        setFps(Math.round(frameCount));
        frameCount = 0;
        lastTime = currentTime;
      }

      requestAnimationFrame(measureFPS);
    };

    const id = requestAnimationFrame(measureFPS);
    return () => cancelAnimationFrame(id);
  }, []);

  // Color-coded performance indicators
  const color = fps < 30 ? '#EF4444' : fps < 50 ? '#F59E0B' : '#22C55E';

  return (
    <View style={styles.fpsCounter}>
      <Text style={[styles.fpsText, { color }]}>{fps} FPS</Text>
    </View>
  );
};

// Product Card Component
// ⚠️ PERFORMANCE PROBLEM: This component re-renders on EVERY parent state change
// Even when its props (product, onPress) haven't changed!
// TODO: Optimize this component to prevent unnecessary re-renders
// HINT: Use React.memo() to wrap this component
const ProductCard = React.memo(({ product, onPress }) => {
  // ⚠️ PERFORMANCE PROBLEM: This console.log creates output on EVERY render
  // When you scroll, you'll see hundreds of logs spamming the console
  // This proves how many unnecessary re-renders are happening
  // console.log(`🔄 ProductCard ${product.id} rendered`);

  // TODO: Add performance monitoring here
  // HINT: Use console.time() and console.timeEnd() to measure render time
  console.time(`ProductCard-${product.id}`);
  
  // TODO: Add performance monitoring end
  // HINT: console.timeEnd(`ProductCard-${product.id}`);
  console.timeEnd(`ProductCard-${product.id}`);

  return (
    <TouchableOpacity style={styles.card} onPress={() => onPress(product)}>
      <Image
        source={{ uri: product.image }}
        style={styles.image}
        resizeMode="cover"
        // ⚠️ PERFORMANCE PROBLEM: No image optimization props
        // Images load slowly and consume unnecessary memory
        // TODO: Add image optimization props
        // HINT: resizeMode="cover" and defaultSource
      />
      <View style={styles.info}>
        <Text style={styles.name}>{product.name}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {product.description}
        </Text>
        <View style={styles.footer}>
          <Text style={styles.price}>${product.price}</Text>
          <Text style={styles.rating}>⭐ {product.rating}</Text>
          <Text style={[styles.stock, !product.inStock && styles.outOfStock]}>
            {product.inStock ? 'In Stock' : 'Out of Stock'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'inStock', 'outOfStock'

  // Load products on mount
  useEffect(() => {
    // Simulate API delay
    setTimeout(() => {
      setProducts(generateProducts(100));
      setLoading(false);
    }, 1000);
  }, []);

  // ⚠️ PERFORMANCE PROBLEM: This calculation runs on EVERY render
  // Even when products and filter haven't changed!
  // When you change filter, it recalculates. When you scroll, it recalculates.
  // When you press a button, it recalculates. This is wasteful!
  // Filter products based on stock status
  // TODO: Optimize this calculation using useMemo()
  // HINT: This function runs on every render, even when products/filter haven't changed
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      if (filter === 'inStock') return product.inStock;
      if (filter === 'outOfStock') return !product.inStock;
      return true;
    });
  }, [products, filter]);

  // ⚠️ PERFORMANCE PROBLEM: This expensive calculation runs on EVERY render
  // It loops through ALL filtered products and adds up prices
  // This happens when you scroll, when you press buttons, when anything changes!
  // TODO: Calculate total value using useMemo() to avoid recalculating on every render
  // HINT: This is an expensive calculation that should be memoized
  const totalValue = useMemo(() => {
    return filteredProducts.reduce(
      (sum, product) => sum + parseFloat(product.price),
      0
    );
  }, [filteredProducts]);

  const handleProductPress = useCallback((product) => {
    // TODO: Write a test for this function
    // TEST: Should increment selectedCount when called
    console.log('Product pressed:', product.name);
  }, []);

  const renderProduct = useCallback(({ item }) => {
    return <ProductCard product={item} onPress={handleProductPress} />;
  }, [handleProductPress]);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Loading Products...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <FPSCounter />

      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Quality Assurance Demo</Text>
        <Text style={styles.subtitle}>
          {filteredProducts.length} products • ${totalValue.toFixed(2)} total
        </Text>
      </View>

      {/* Filter Buttons */}
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'inStock' && styles.filterButtonActive]}
          onPress={() => setFilter('inStock')}
        >
          <Text style={[styles.filterText, filter === 'inStock' && styles.filterTextActive]}>
            In Stock
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'outOfStock' && styles.filterButtonActive]}
          onPress={() => setFilter('outOfStock')}
        >
          <Text style={[styles.filterText, filter === 'outOfStock' && styles.filterTextActive]}>
            Out of Stock
          </Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      {/* ⚠️ PERFORMANCE PROBLEM: This FlatList has NO optimizations */}
      {/* It renders ALL items at once and keeps them in memory */}
      {/* This causes lag when scrolling through 100+ items */}
      {/* TODO: Optimize this FlatList for better performance */}
      {/* HINTS:
        - Add removeClippedSubviews={true}
        - Add maxToRenderPerBatch={10}
        - Add updateCellsBatchingPeriod={50}
        - Add initialNumToRender={10}
        - Add windowSize={10}
        - Add getItemLayout for consistent item heights
      */}
      <FlatList
        data={filteredProducts}
        renderItem={renderProduct}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  fpsCounter: {
    position: 'absolute',
    top: 50,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 8,
    borderRadius: 8,
    zIndex: 999,
  },
  fpsText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  header: {
    padding: 20,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#FFF',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#F0F0F0',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterTextActive: {
    color: '#FFF',
  },
  list: {
    padding: 12,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#E0E0E0',
  },
  info: {
    flex: 1,
    marginLeft: 12,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  description: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
    marginRight: 12,
  },
  rating: {
    fontSize: 14,
    color: '#666',
    marginRight: 12,
  },
  stock: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22C55E',
  },
  outOfStock: {
    color: '#EF4444',
  },
});

// ==============================================
// TESTING INSTRUCTIONS
// ==============================================
// Create a file called __tests__/App.test.js with the following tests:
//
// 1. Test that ProductCard renders correctly
// 2. Test that filtering works (all, inStock, outOfStock)
// 3. Test that handleProductPress is called when card is tapped
// 4. Test that totalValue calculation is correct
//
// Example test structure:
// import React from 'react';
// import { render, fireEvent } from '@testing-library/react-native';
// import App from '../App';
//
// describe('App', () => {
//   it('renders without crashing', () => {
//     const { getByText } = render(<App />);
//     expect(getByText('Quality Assurance Demo')).toBeTruthy();
//   });
//
//   // Add more tests here...
// });

// ==============================================
// PERFORMANCE PROBLEMS SUMMARY
// ==============================================
// This unoptimized version has the following issues:
//
// 1. ProductCard re-renders unnecessarily on every parent state change
//    - Solution: Wrap with React.memo()
//    - Watch the console logs to see excessive re-renders!
//
// 2. filteredProducts recalculates on every render
//    - Solution: Use useMemo() with [products, filter] dependencies
//    - This wastes CPU cycles filtering the same data repeatedly
//
// 3. totalValue recalculates on every render (expensive loop)
//    - Solution: Use useMemo() with [filteredProducts] dependency
//    - Loops through all products unnecessarily
//
// 4. FlatList has no performance optimizations
//    - Solution: Add removeClippedSubviews, maxToRenderPerBatch, etc.
//    - Watch the FPS counter drop when scrolling!
//
// 5. Images load without optimization props
//    - Solution: Add resizeMode and defaultSource
//    - Images load slowly and consume memory
//
// STUDENT EXPERIENCE:
// - FPS counter will show 30-45 FPS (red/yellow) when scrolling
// - Console will spam with "🔄 ProductCard product-X rendered" logs
// - Scrolling will feel laggy and janky
// - After optimization, FPS should reach 55-60 FPS (green)
