// sistema.js
// -----------------------------------------------------
//MOCK DATA (simulação de sensores)
// ------------------------------------------------------
const SENSOR_DATA = Object.freeze([
  { id: 1, valor: 120 },
  { id: 2, valor: 340 },
  { id: 3, valor: 999999999999 } // valor inválido (overflow)
]);

// ------------------------------------------------------
// REPOSITORY (acesso aos dados)
// ------------------------------------------------------
class SensorRepository {
  obterTodos() {
    // Simula leitura de banco
    return SENSOR_DATA;
  }
}

// ------------------------------------------------------
// SERVICE (regras de negócio + resiliência)
// ------------------------------------------------------
class ProcessamentoService {
  constructor() {
    this.LIMITE_OVERFLOW = 1_000_000;
  }

  processarSensores(sensores) {
    const resultados = [];
    const erros = [];

    for (const sensor of sensores) {
      try {
        this.validarSensor(sensor);

        const valorProcessado = this.calcular(sensor.valor);

        resultados.push({
          id: sensor.id,
          valorProcessado,
          status: "OK"
        });

      } catch (erro) {
        erros.push({
          sensorId: sensor.id,
          mensagem: erro.message,
          data: new Date().toISOString()
        });

        
        continue;
      }
    }

    return { resultados, erros };
  }

  validarSensor(sensor) {
    if (typeof sensor.valor !== "number") {
      throw new Error("Valor inválido (não numérico)");
    }

    if (sensor.valor > this.LIMITE_OVERFLOW) {
      throw new Error("Overflow detectado");
    }
  }

  calcular(valor) {
    // Simula processamento seguro
    return valor * 2;
  }
}

// ------------------------------------------------------
// CONTROLLER (orquestra o fluxo)
// ------------------------------------------------------
class SistemaController {
  constructor({ repository, service }) {
    this.repository = repository;
    this.service = service;
  }

  executar() {
    try {
      const sensores = this.repository.obterTodos();

      const { resultados, erros } =
        this.service.processarSensores(sensores);

      this.exibirResultados(resultados);
      this.exibirErros(erros);

    } catch (erroCritico) {
      console.error("Falha crítica no sistema:", erroCritico.message);
    }
  }

  exibirResultados(resultados) {
    console.log("\n=== RESULTADOS PROCESSADOS ===");
    resultados.forEach(r => {
      console.log(`Sensor ${r.id} → ${r.valorProcessado}`);
    });
  }

  exibirErros(erros) {
    if (erros.length === 0) return;

    console.log("\n=== ERROS TRATADOS ===");
    erros.forEach(e => {
      console.log(`Sensor ${e.sensorId}: ${e.mensagem}`);
    });
  }
}

// ------------------------------------------------------
// BOOTSTRAP (inicialização do sistema)
// ------------------------------------------------------
(function iniciarSistema() {
  const repository = new SensorRepository();
  const service = new ProcessamentoService();

  const controller = new SistemaController({
    repository,
    service
  });

  controller.executar();
})();