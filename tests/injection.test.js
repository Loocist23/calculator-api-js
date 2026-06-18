/**
 * Tests de sécurité - Injection et vulnérabilités
 * Teste la résistance de l'API aux attaques par injection
 */

const http = require('http');
const { requestHandler } = require('../src/server');
const { request } = require('./helpers/http');

describe("Tests de sécurité - Injection", () => {
  let server;

  beforeAll((done) => {
    server = http.createServer(requestHandler);
    server.listen(0, "127.0.0.1", done);
  });

  afterAll((done) => {
    server.close(done);
  });

  // ========================================================================
  // Tests d'injection dans le paramètre operation
  // ========================================================================
  describe("Injection dans le paramètre 'operation'", () => {
    it("devrait rejeter l'injection de code JavaScript via operation", async () => {
      const maliciousOp = "add;console.log('hacked')";
      const { status, body } = await request(server, `/calculate?operation=${maliciousOp}&a=1&b=2`);
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection via template literals", async () => {
      const maliciousOp = "${require('fs').readFileSync('/etc/passwd')}";
      const { status, body } = await request(server, `/calculate?operation=${maliciousOp}&a=1&b=2`);
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection de fonction constructor", async () => {
      const { status, body } = await request(server, "/calculate?operation=constructor&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection de prototype __proto__", async () => {
      const { status, body } = await request(server, "/calculate?operation=__proto__&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection de prototype prototype", async () => {
      const { status, body } = await request(server, "/calculate?operation=prototype&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnu/);
    });

    it("devrait rejeter l'injection avec des caractères spéciaux (point-virgule)", async () => {
      const { status, body } = await request(server, "/calculate?operation=add;alert(1)&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection avec des parenthèses", async () => {
      const { status, body } = await request(server, "/calculate?operation=add()&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection avec des accolades", async () => {
      const { status, body } = await request(server, "/calculate?operation={0}&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection avec eval", async () => {
      const { status, body } = await request(server, "/calculate?operation=eval&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection avec Function", async () => {
      const { status, body } = await request(server, "/calculate?operation=Function&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter les opérations en majuscules", async () => {
      const { status, body } = await request(server, "/calculate?operation=ADD&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter les opérations avec espaces", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent(" add ") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter les opérations vides après encoding", async () => {
      const { status, body } = await request(server, "/calculate?operation=&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });
  });

  // ========================================================================
  // Tests d'injection dans les paramètres a et b
  // ========================================================================
  describe("Injection dans les paramètres 'a' et 'b'", () => {
    it("devrait rejeter a avec injection de code JavaScript", async () => {
      const maliciousA = "1;console.log('hacked')";
      const { status, body } = await request(server, `/calculate?operation=add&a=${maliciousA}&b=2`);
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter b avec injection de code JavaScript", async () => {
      const maliciousB = "2;alert(1)";
      const { status, body } = await request(server, `/calculate?operation=add&a=1&b=${maliciousB}`);
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec des lettres alphabétiques", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=abc123&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter b avec des caractères spéciaux", async () => {
      // # est un fragment URL, donc on encode pour que ça fasse partie du paramètre
      const { status, body } = await request(server, "/calculate?operation=add&a=1&b=" + encodeURIComponent("2#3"));
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec des espaces", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=" + encodeURIComponent(" 1 2 ") + "&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec des parenthèses", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=(1+2)&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec des caractères Unicode", async () => {
      // Caractères Unicode full-width (ne sont pas des chiffres)
      const { status, body } = await request(server, "/calculate?operation=add&a=" + encodeURIComponent("１２３") + "&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec null byte", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=" + encodeURIComponent("1\0") + "&b=2");
      expect(status).toBe(400);
    });

    it("devrait rejeter a avec des balises HTML", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=<script>alert(1)</script>&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec des guillemets", async () => {
      const { status, body } = await request(server, '/calculate?operation=add&a="123"&b=2');
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec des apostrophes", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a='123'&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec des backticks", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=`123`&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });
  });

  // ========================================================================
  // Tests de strings très longs (DoS)
  // ========================================================================
  describe("Attaques par strings très longs (DoS)", () => {
    const longString = 'a'.repeat(10000);

    it("devrait rejeter operation avec string très long (10000 chars)", async () => {
      const { status, body } = await request(server, `/calculate?operation=${longString}&a=1&b=2`);
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter a avec string très long", async () => {
      const { status, body } = await request(server, `/calculate?operation=add&a=${longString}&b=2`);
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter b avec string très long", async () => {
      const { status, body } = await request(server, `/calculate?operation=add&a=1&b=${longString}`);
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait gérer les nombres très grands (mais valides)", async () => {
      const largeNumber = '9'.repeat(50); // Nombre avec 50 chiffres
      const { status, body } = await request(server, `/calculate?operation=add&a=${largeNumber}&b=1`);
      // Number() en JS peut gérer ça, mais ça devient Infinity ou 1e+50
      expect(status).toBe(200);
      // Le résultat sera Infinity, 'Infinity', ou un nombre en notation scientifique
      expect([Infinity, 'Infinity', 1e+50]).toContain(body.result);
    });
  });

  // ========================================================================
  // Tests de caractères Unicode et encodages
  // ========================================================================
  describe("Caractères Unicode et encodages malveillants", () => {
    it("devrait rejeter operation avec caractères Unicode invisibles", async () => {
      // \u200B est un espace insécable (zero-width space)
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add\u200B") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter operation avec zero-width space", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("a\u200Bd\u200Bd") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter a avec caractères de contrôle", async () => {
      // \u0000 est un null byte
      const { status, body } = await request(server, "/calculate?operation=add&a=" + encodeURIComponent("1\u0000") + "&b=2");
      expect(status).toBe(400);
    });

    it("devrait rejeter operation avec newline characters", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add\n") + "&a=1&b=2");
      expect(status).toBe(400);
    });

    it("devrait rejeter operation avec carriage return", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add\r") + "&a=1&b=2");
      expect(status).toBe(400);
    });

    it("devrait rejeter operation avec tabulation", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add\t") + "&a=1&b=2");
      expect(status).toBe(400);
    });
  });

  // ========================================================================
  // Tests d'injection SQL (même si pas de base de données)
  // ========================================================================
  describe("Payloads d'injection SQL", () => {
    it("devrait rejeter SQL injection dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add'; DROP TABLE users;--") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter SQL injection dans a", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=" + encodeURIComponent("1 OR 1=1") + "&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter SQL injection UNION dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("UNION SELECT") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter SQL comment dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=add/*&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });
  });

  // ========================================================================
  // Tests XSS (Cross-Site Scripting)
  // ========================================================================
  describe("Payloads XSS", () => {
    it("devrait rejeter XSS dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=<script>alert(1)</script>&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter XSS avec img tag dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("<img src=x onerror=alert(1)>") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter XSS dans a", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=<script>alert(1)</script>&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter XSS avec javascript: URL dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=javascript:alert(1)&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter XSS avec onerror dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add onerror=alert(1)") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter XSS avec expression JavaScript dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=add${alert(1)}&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });
  });

  // ========================================================================
  // Tests de prototype pollution
  // ========================================================================
  describe("Attaques de prototype pollution", () => {
    it("devrait rejeter l'injection via __proto__ dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=__proto__&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection via constructor.prototype", async () => {
      const { status, body } = await request(server, "/calculate?operation=constructor.prototype&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter l'injection via prototype dans a", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=__proto__&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });
  });

  // ========================================================================
  // Tests de path traversal (même si pas applicable ici)
  // ========================================================================
  describe("Attaques de path traversal", () => {
    it("devrait rejeter path traversal dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=../../../etc/passwd&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter path traversal dans a", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=../../../etc/passwd&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter null byte injection dans operation", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add\0malicious") + "&a=1&b=2");
      expect(status).toBe(400);
    });
  });

  // ========================================================================
  // Tests de command injection
  // ========================================================================
  describe("Attaques de command injection", () => {
    it("devrait rejeter command injection avec pipe", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add|cat /etc/passwd") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter command injection avec point-virgule", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add; ls") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter command injection avec &&", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add && rm -rf /") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter command injection avec backticks", async () => {
      const { status, body } = await request(server, "/calculate?operation=`ls`&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter command injection avec $()", async () => {
      const { status, body } = await request(server, "/calculate?operation=$(ls)&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });
  });

  // ========================================================================
  // Tests de manipulation de query string
  // ========================================================================
  describe("Manipulation de query string", () => {
    it("devrait rejeter les paramètres operation dupliqués (deviendront tableau)", async () => {
      // Node.js querystring.parse retourne un tableau pour les paramètres dupliqués
      const { status, body } = await request(server, "/calculate?operation=divide&operation=add&a=10&b=2");
      expect(status).toBe(400);
      // operation devient ['divide', 'add'] qui ne match aucun case du switch
    });

    it("devrait rejeter les paramètres vides", async () => {
      const { status, body } = await request(server, "/calculate?operation=&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter les paramètres avec juste des espaces", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("   ") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait gérer les paramètres avec encoding URL", async () => {
      // 'add' encodé en hex
      const { status, body } = await request(server, "/calculate?operation=%61%64%64&a=1&b=2");
      expect(status).toBe(200);
      expect(body.operation).toBe('add');
      expect(body.result).toBe(3);
    });

    it("devrait rejeter les paramètres avec double encoding", async () => {
      // Double encoding : %2561%2564%2564
      // url.parse décode une seule fois : %2561%2564%2564 -> %61%64%64
      // qui n'est pas une opération valide
      const { status, body } = await request(server, "/calculate?operation=%2561%2564%2564&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });
  });

  // ========================================================================
  // Tests de coercion de type malveillante
  // ========================================================================
  describe("Coercion de type malveillante", () => {
    it("devrait rejeter a avec la chaine 'true' (Number('true') = NaN)", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=true&b=2");
      // Number('true') = NaN, donc ça devrait être rejeté
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec la chaine 'false' (Number('false') = NaN)", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=false&b=2");
      // Number('false') = NaN
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec la chaine 'null' (Number('null') = NaN)", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=null&b=2");
      // Number('null') = NaN (seul la valeur null donne 0, pas la chaine)
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec undefined (chaine vide)", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=undefined&b=2");
      // Number('undefined') = NaN
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec objet JSON", async () => {
      const { status, body } = await request(server, '/calculate?operation=add&a={"a":1}&b=2');
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter a avec array notation", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=[1,2,3]&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });
  });

  // ========================================================================
  // Tests de regex injection
  // ========================================================================
  describe("Regex injection", () => {
    it("devrait rejeter operation avec regex pattern", async () => {
      const { status, body } = await request(server, "/calculate?operation=/add/&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter operation avec regex special chars", async () => {
      const { status, body } = await request(server, "/calculate?operation=add.*&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter a avec regex pattern", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=/123/&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });
  });

  // ========================================================================
  // Tests de format string attack
  // ========================================================================
  describe("Format string attacks", () => {
    it("devrait rejeter operation avec format specifiers", async () => {
      const { status, body } = await request(server, "/calculate?operation=%s%s%s&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter operation avec %n format specifier", async () => {
      const { status, body } = await request(server, "/calculate?operation=add%n&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter a avec format specifiers", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=%d&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });
  });

  // ========================================================================
  // Tests de HTTP parameter pollution
  // ========================================================================
  describe("HTTP Parameter Pollution (HPP)", () => {
    it("devrait rejeter les paramètres operation dupliqués (deviendront tableau)", async () => {
      // Node.js querystring.parse retourne un tableau pour les paramètres dupliqués
      // operation devient ['divide', 'add'] qui n'est pas une string valide
      const { status, body } = await request(server, "/calculate?operation=divide&operation=add&a=10&b=2");
      expect(status).toBe(400);
      // Le switch case va essayer de comparer un tableau, ce qui échouera
    });

    it("devrait rejeter les paramètres a dupliqués (deviendront tableau)", async () => {
      // a devient ['5', '10'] et Number(['5', '10']) = NaN
      const { status, body } = await request(server, "/calculate?operation=add&a=5&a=10&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("devrait rejeter les paramètres b dupliqués (deviendront tableau)", async () => {
      // b devient ['2', '10'] et Number(['2', '10']) = NaN
      const { status, body } = await request(server, "/calculate?operation=add&a=5&b=2&b=10");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });
  });

  // ========================================================================
  // Tests de mixed case et variations
  // ========================================================================
  describe("Variations de cas et formatage", () => {
    it("devrait rejeter operation en camelCase Add", async () => {
      const { status, body } = await request(server, "/calculate?operation=Add&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter operation avec majuscule au milieu", async () => {
      const { status, body } = await request(server, "/calculate?operation=aDd&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter operation avec underscore", async () => {
      const { status, body } = await request(server, "/calculate?operation=add_operation&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter operation avec tiret", async () => {
      const { status, body } = await request(server, "/calculate?operation=add-operation&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("devrait rejeter operation avec espace", async () => {
      const { status, body } = await request(server, "/calculate?operation=" + encodeURIComponent("add operation") + "&a=1&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });
  });
});
