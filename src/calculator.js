/**
 * Calculator - Logique métier de la calculatrice
 * Implémente les quatre opérations arithmétiques de base
 */

class Calculator {
  /**
   * Additionne deux nombres
   * @param {number} a - Premier nombre
   * @param {number} b - Deuxième nombre
   * @returns {number} La somme de a et b
   */
  add(a, b) {
    return a + b;
  }

  /**
   * Soustrait deux nombres
   * @param {number} a - Premier nombre
   * @param {number} b - Deuxième nombre
   * @returns {number} La différence entre a et b
   */
  subtract(a, b) {
    return a - b;
  }

  /**
   * Multiplie deux nombres
   * @param {number} a - Premier nombre
   * @param {number} b - Deuxième nombre
   * @returns {number} Le produit de a et b
   */
  multiply(a, b) {
    return a * b;
  }

  /**
   * Divise deux nombres
   * @param {number} a - Dividende
   * @param {number} b - Diviseur
   * @returns {number} Le quotient de a divisé par b
   * @throws {Error} Si b est égal à 0
   */
  divide(a, b) {
    if (b === 0) {
      throw new Error("Division par zéro impossible.");
    }
    return a / b;
  }
}

// Exporter la classe pour les tests
module.exports = Calculator;
