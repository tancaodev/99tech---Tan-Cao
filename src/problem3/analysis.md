# Problem 3: Messy React - Analysis

## Computational Inefficiencies and Anti-patterns

### 1. **TypeScript Issues**

#### Missing Interface Properties
- `WalletBalance` interface is missing the `blockchain` property that's used in the code
- `FormattedWalletBalance` extends `WalletBalance` but the code treats them as separate types
- `Props` interface extends `BoxProps` but doesn't add any properties (redundant)

#### Type Safety Issues
- `getPriority` function uses `any` type for blockchain parameter
- Missing proper typing for `useWalletBalances()` and `usePrices()` return types
- `classes` variable is used but not defined or imported

### 2. **React Hooks and Performance Issues**

#### Unnecessary Re-computations
- `formattedBalances` is computed on every render without `useMemo`
- `rows` is computed on every render without `useMemo`
- `getPriority` function is recreated on every render (should be moved outside component or memoized)

#### Missing Dependencies
- `useMemo` for `sortedBalances` includes `prices` in dependencies but doesn't use `prices` in the computation
- `formattedBalances` and `rows` should be memoized with proper dependencies

#### Inefficient Key Usage
- Using array `index` as React key instead of unique identifier (causes unnecessary re-renders)

### 3. **Logic and Algorithm Issues**

#### Incorrect Filter Logic
```typescript
if (lhsPriority > -99) {  // Should be balancePriority
  if (balance.amount <= 0) {
    return true;  // This returns true for negative/zero amounts (incorrect)
  }
}
return false
```
- Variable name mismatch: `lhsPriority` should be `balancePriority`
- Logic is inverted: should filter OUT negative/zero amounts, not include them
- Missing return statement in sort function

#### Inefficient Sorting
- `getPriority` is called multiple times for the same blockchain values
- No early termination in sort comparison

#### Unused Variables
- `formattedBalances` is computed but never used
- `children` is destructured from props but never used

### 4. **Code Structure Issues**

#### Function Placement
- `getPriority` should be outside component or memoized
- Magic numbers (100, 50, 30, etc.) should be constants

#### Naming Conventions
- Inconsistent variable naming (`lhs`/`rhs` vs `left`/`right`)
- Unclear variable names (`lhsPriority` vs `balancePriority`)

### 5. **Performance Anti-patterns**

#### Multiple Array Iterations
- `filter()` then `sort()` then `map()` creates multiple array iterations
- Could be optimized with single iteration

#### Missing Memoization
- Expensive computations not memoized
- Component will re-render unnecessarily

## Summary of Issues

1. **Type Safety**: Missing properties, incorrect types, undefined variables
2. **Performance**: Unnecessary re-computations, missing memoization, inefficient algorithms
3. **Logic Errors**: Incorrect filter logic, incomplete sort function, variable name mismatches
4. **Code Quality**: Poor naming, magic numbers, unused variables
5. **React Best Practices**: Missing keys, unnecessary re-renders, inefficient hooks usage
