// Example test demonstrating Test-Driven Development (TDD)
// WHY: Shows how to write tests BEFORE writing code

import { validateTripInput } from '../../shared/utils/validation';

describe('validateTripInput - TDD Example', () => {
  // Test 1: Define what valid input looks like
  it('should pass validation for valid trip data', () => {
    const validInput = {
      destination: 'Tokyo',
      days: 5,
    };

    const result = validateTripInput(validInput);
    expect(result.success).toBe(true);
  });

  // Test 2: Test minimum days boundary  
  it('should reject trips with 0 days', () => {
    const invalidInput = {
      destination: 'Paris',
      days: 0,
    };

    const result = validateTripInput(invalidInput);
    expect(result.success).toBe(false);
  });

  // Test 3: Test maximum days boundary
  it('should reject trips over 30 days', () => {
    const invalidInput = {
      destination: 'World Tour',
      days: 31,
    };

    const result = validateTripInput(invalidInput);
    expect(result.success).toBe(false);
  });

  // Test 4: Test destination validation
  it('should reject empty destination', () => {
    const invalidInput = {
      destination: '',
      days: 5,
    };

    const result = validateTripInput(invalidInput);
    expect(result.success).toBe(false);
  });

  // Test 5: Test too-long destination
  it('should reject destination over 100 characters', () => {
    const invalidInput = {
      destination: 'A'.repeat(101), // 101 characters
      days: 5,
    };

    const result = validateTripInput(invalidInput);
    expect(result.success).toBe(false);
  });
});

// Now YOU would implement validateTripInput() to make these tests pass!
// That's TDD: Tests first → Code second
