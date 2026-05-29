/**
 * Tests unitaires pour la classe Calculator
 * Teste la logique métier en isolation (sans HTTP)
 */

const Calculator = require('../src/calculator');

describe("Calculator", () => {
  let calculator;

  beforeEach(() => {
    calculator = new Calculator();
  });

  // ========================================================================
  // Tests pour l'addition
  // ========================================================================
  describe("add", () => {
    it.each`
      a         | b         | expected
      ${2}      | ${3}      | ${5}
      ${-5}     | ${-3}     | ${-8}
      ${-5}     | ${3}      | ${-2}
      ${7}      | ${0}      | ${7}
      ${0.1}    | ${0.2}   | ${0.3}
    `("devrait retourner $a + $b = $expected", ({ a, b, expected }) => {
      expect(calculator.add(a, b)).toBeCloseTo(expected);
    });

    it("devrait gérer la coercion JS: add(null, 2) = 2", () => {
      expect(calculator.add(null, 2)).toBe(2);
    });
  });

  // ========================================================================
  // Tests pour la soustraction
  // ========================================================================
  describe("subtract", () => {
    it.each`
      a         | b         | expected
      ${10}     | ${4}      | ${6}
      ${3}      | ${10}     | ${-7}
      ${5}      | ${0}      | ${5}
      ${-5}     | ${-3}     | ${-2}
      ${0.3}    | ${0.1}   | ${0.2}
    `("devrait retourner $a - $b = $expected", ({ a, b, expected }) => {
      expect(calculator.subtract(a, b)).toBeCloseTo(expected);
    });

    it("devrait gérer la coercion JS: subtract(undefined, 5) = NaN", () => {
      expect(calculator.subtract(undefined, 5)).toBeNaN();
    });
  });

  // ========================================================================
  // Tests pour la multiplication
  // ========================================================================
  describe("multiply", () => {
    it.each`
      a         | b         | expected
      ${6}      | ${7}      | ${42}
      ${0}      | ${999}    | ${0}
      ${-3}     | ${-4}     | ${12}
      ${3}      | ${-4}     | ${-12}
      ${0.1}    | ${0.2}   | ${0.02}
    `("devrait retourner $a * $b = $expected", ({ a, b, expected }) => {
      expect(calculator.multiply(a, b)).toBeCloseTo(expected);
    });

    it("devrait gérer la coercion JS: multiply('abc', 3) = NaN", () => {
      expect(calculator.multiply("abc", 3)).toBeNaN();
    });

    it("devrait gérer la coercion JS: multiply(NaN, 5) = NaN", () => {
      expect(calculator.multiply(NaN, 5)).toBeNaN();
    });
  });

  // ========================================================================
  // Tests pour la division
  // ========================================================================
  describe("divide", () => {
    it.each`
      a         | b         | expected
      ${20}     | ${5}      | ${4}
      ${0}      | ${5}      | ${0}
      ${-10}    | ${-2}     | ${5}
      ${-7}     | ${2}      | ${-3.5}
      ${10}     | ${3}      | ${3.3333333333}
    `("devrait retourner $a / $b ≈ $expected", ({ a, b, expected }) => {
      expect(calculator.divide(a, b)).toBeCloseTo(expected);
    });

    it("devrait lever une erreur pour division par zéro", () => {
      expect(() => calculator.divide(10, 0)).toThrow("Division par zéro impossible.");
    });

    it("devrait lever une erreur pour division par zéro avec a=0", () => {
      expect(() => calculator.divide(0, 0)).toThrow("Division par zéro impossible.");
    });
  });

  // ========================================================================
  // Tests de coercion de types (documentation du comportement JS)
  // ========================================================================
  describe("Comportement de coercion JavaScript", () => {
    it("add(null, 2) devrait retourner 2 (null coercé en 0)", () => {
      expect(calculator.add(null, 2)).toBe(2);
    });

    it("subtract(undefined, 5) devrait retourner NaN", () => {
      expect(calculator.subtract(undefined, 5)).toBeNaN();
    });

    it("multiply('abc', 3) devrait retourner NaN", () => {
      expect(calculator.multiply("abc", 3)).toBeNaN();
    });

    it("divide(NaN, 5) devrait retourner NaN", () => {
      expect(calculator.divide(NaN, 5)).toBeNaN();
    });

    it("add('5', '3') devrait retourner '53' (concaténation de strings)", () => {
      expect(calculator.add("5", "3")).toBe("53");
    });
  });

  // ========================================================================
  // Tests de valeurs limites (edge cases)
  // ========================================================================
  describe("Edge cases", () => {
    it("devrait gérer les très grandes valeurs", () => {
      const large = 1e308;
      expect(calculator.add(large, large)).toBe(Infinity);
    });

    it("devrait gérer -0 correctement", () => {
      expect(calculator.add(-0, 5)).toBe(5);
    });

    it("devrait gérer l'addition de 0.1 + 0.2", () => {
      // Note: JavaScript a des problèmes de précision avec les flottants
      // 0.1 + 0.2 = 0.30000000000000004
      expect(calculator.add(0.1, 0.2)).toBeCloseTo(0.3);
    });

    it("devrait gérer la soustraction de 0.3 - 0.1", () => {
      expect(calculator.subtract(0.3, 0.1)).toBeCloseTo(0.2);
    });

    it("devrait gérer la multiplication de 0.1 * 0.2", () => {
      expect(calculator.multiply(0.1, 0.2)).toBeCloseTo(0.02);
    });

    it("devrait gérer la division de 0.3 par 0.1", () => {
      expect(calculator.divide(0.3, 0.1)).toBeCloseTo(3);
    });
  });
});
