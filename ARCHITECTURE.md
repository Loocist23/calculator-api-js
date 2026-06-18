# Architecture & Technologies - Calculator API

---

## Type d'architecture

- **API REST simple** (sans framework)
- **Couche unique** : Pas de MVC, pas de middleware
- **Stateless** : Aucune session, pas d'état côté serveur
- **Module Node.js natif** : Utilise uniquement `http` et `url` (pas d'Express, Koa, etc.)

---

## Technologies utilisées

| Élément | Technologie | Version |
|---------|-------------|---------|
| **Runtime** | Node.js | >= 18.0.0 |
| **Serveur HTTP** | Module natif `http` | - |
| **Parsing URL** | Module natif `url` | - |
| **Logique métier** | JavaScript pur (ES6+) | - |
| **Tests** | Jest | ^29.7.0 |
| **Linting** | ESLint | ^9.0.0 |
| **CI/CD** | GitHub Actions | - |

---

## Tests

### 1. Tests unitaires (`tests/calculator.test.js`)
- **Cible** : La classe `Calculator` (logique métier **en isolation**)
- **Nombre** : 37 tests
- **Couverture** :
  - `add`, `subtract`, `multiply`, `divide`
  - Cas normaux (positifs, négatifs, zéro, décimaux)
  - **Edge cases** : Très grandes valeurs (`1e308`), `-0`, précision flottante (`0.1 + 0.2`)
  - **Comportement JavaScript** : Coercion de types (`null`, `undefined`, `NaN`, strings)
  - **Erreurs** : Division par zéro → lève `Error("Division par zéro impossible.")`

### 2. Tests d'intégration (`tests/api.test.js`)
- **Cible** : L'API HTTP (requêtes réelles via `http` natif)
- **Nombre** : 38 tests
- **Couverture** :
  - **Performance** : Temps de réponse < 100ms
  - **Headers** : Vérification CORS (`Access-Control-Allow-*`, `Content-Type`)
  - **Méthodes HTTP** :
    - `OPTIONS /calculate` → 204 (preflight CORS)
    - `GET /calculate` → 200 (succès) ou 400 (erreur)
    - `POST`, `PUT`, `DELETE` → 405 (méthode non autorisée)
  - **Routes** :
    - `/calculate` → OK
    - Autres routes → 404
  - **Erreurs 400** :
    - Paramètres manquants (`operation`, `a`, `b`)
    - Paramètres non numériques
    - Opération inconnue
    - Division par zéro
  - **Contrat JSON** :
    - Réussite : `{ operation, a, b, result }`
    - Erreur : `{ error: "message" }`

### 3. Couverture de code

| Fichier | Statements | Branches | Fonctions | Lignes |
|---------|------------|----------|-----------|--------|
| `calculator.js` | **100%** | 100% | 100% | 100% |
| `server.js` | 96.49% | 91.66% | 83.33% | 96.49% |
| **Global** | **96.87%** | 92.3% | 83.33% | **96.87%** |

> **Note** : La couverture des fonctions est à 83% car le démarrage du serveur (`if (require.main === module)`) n'est pas testé (volontaire).

---

## Securite

### Ce qui est implémenté et testé

| Mécanisme | Implémentation | Tests associés |
|-----------|----------------|---------------|
| **CORS** | Headers configurés sur **toutes** les réponses (`Access-Control-Allow-Origin: *`, etc.) | Oui (200 / 400 / OPTIONS / erreurs) |
| **Validation des entrées** | Vérification que `a` et `b` sont des nombres (`Number()` + `isNaN()`) | Oui (tests d'erreur 400) |
| **Gestion des erreurs** | Try/catch autour des opérations (ex: division par zéro) | Oui (retourne 400 avec message) |
| **Méthodes autorisées** | Seule `GET` et `OPTIONS` acceptées (405 pour les autres) | Oui (POST/PUT/DELETE → 405) |
| **Routes sécurisées** | Seule `/calculate` est valide (404 pour les autres) | Oui |

### Pas de tests de sécurité dédiés
**Non**, ce projet **n'a pas de tests de sécurité spécifiques** comme :
- Tests d'injection (SQL, NoSQL, code) → *Pas applicable* (pas de base de données)
- Tests XSS → *Pas applicable* (pas de rendu HTML)
- Tests CSRF → *Pas applicable* (pas de cookies/sessions)
- Tests de rate limiting → *Non implémenté*
- Tests de sécurité des headers (ex: `X-Content-Type-Options`, `X-Frame-Options`) → *Non présents*

> **Pourquoi ?**
> C'est une API **très simple** sans :
> - Base de données
> - Authentification
> - Stockage de données sensibles
> - Rendu HTML
> Les **seuls risques** sont couverts par la validation des entrées et le CORS.

---
