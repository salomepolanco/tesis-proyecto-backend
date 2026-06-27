/**
 * Servicio para interactuar con la API de Langflow
 */

interface LangflowConfig {
  baseURL: string;
  apiKey: string;
  orgId?: string;
  flowId: string;
}

interface LangflowResponse {
  outputs?: Array<{
    outputs?: Array<{
      results?: {
        message?: {
          text?: string;
        };
      };
    }>;
  }>;
  [key: string]: any;
}

class LangflowService {
  private baseURL: string;
  private apiKey: string;
  private orgId?: string;
  private flowId: string;

  constructor(config: LangflowConfig) {
    this.baseURL = config.baseURL;
    this.apiKey = config.apiKey;
    this.orgId = config.orgId;
    this.flowId = config.flowId;
  }

  /**
   * Genera un ID de sesión único
   */
  private generateSessionId(): string {
    return `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Construye headers de autenticación según el tipo de API key
   */
  private buildHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (this.apiKey.startsWith('sk-')) {
      headers['x-api-key'] = this.apiKey;
    } else {
      headers['Authorization'] = `Bearer ${this.apiKey}`;
      if (this.orgId) {
        headers['X-DataStax-Current-Org'] = this.orgId;
      }
    }

    return headers;
  }

  /**
   * Ejecuta un flujo de Langflow con el input proporcionado (texto)
   */
  async runFlow(inputValue: string, sessionId?: string): Promise<string> {
    const endpoint = `/api/v1/run/${this.flowId}`;
    const url = `${this.baseURL}${endpoint}`;

    const headers = this.buildHeaders();

    const body = {
      input_value: inputValue,
      output_type: 'chat',
      input_type: 'chat',
      session_id: sessionId || this.generateSessionId(),
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data: LangflowResponse = await response.json();

      // Extraer el texto de la respuesta
      // La estructura puede variar, intentamos diferentes caminos
      if (data.outputs && data.outputs.length > 0) {
        const firstOutput = data.outputs[0];
        if (firstOutput.outputs && firstOutput.outputs.length > 0) {
          const result = firstOutput.outputs[0].results;
          if (result?.message?.text) {
            return result.message.text;
          }
        }
      }

      // Si no encontramos el texto en la estructura esperada, devolvemos el JSON completo como string
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Error al llamar a Langflow:', error);
      throw error;
    }
  }

  /**
   * Ejecuta un flujo de Langflow enviando un objeto JSON completo
   * @param jsonData - Objeto JSON que se enviará a Langflow
   * @param sessionId - ID de sesión opcional
   */
  async runFlowWithJSON(jsonData: any, sessionId?: string): Promise<string> {
    const endpoint = `/api/v1/run/${this.flowId}`;
    const url = `${this.baseURL}${endpoint}`;

    const headers = this.buildHeaders();

    // Convertir el JSON a string para enviarlo como input_value
    const jsonString = JSON.stringify(jsonData, null, 2);

    const body = {
      input_value: jsonString,
      output_type: 'chat',
      input_type: 'chat',
      session_id: sessionId || this.generateSessionId(),
    };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`HTTP error! status: ${response.status}, message: ${errorText}`);
      }

      const data: LangflowResponse = await response.json();

      // Extraer el texto de la respuesta
      // La estructura puede variar, intentamos diferentes caminos
      if (data.outputs && data.outputs.length > 0) {
        const firstOutput = data.outputs[0];
        if (firstOutput.outputs && firstOutput.outputs.length > 0) {
          const result = firstOutput.outputs[0].results;
          if (result?.message?.text) {
            return result.message.text;
          }
        }
      }

      // Si no encontramos el texto en la estructura esperada, devolvemos el JSON completo como string
      return JSON.stringify(data, null, 2);
    } catch (error) {
      console.error('Error al llamar a Langflow con JSON:', error);
      throw error;
    }
  }
}

function getRequiredEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(
      `Variable de entorno requerida: ${name}. Copia .env.example a .env y configúrala.`
    );
  }
  return value;
}

function createLangflowService(): LangflowService {
  return new LangflowService({
    baseURL: getRequiredEnv('LANGFLOW_BASE_URL').replace(/\/$/, ''),
    apiKey: getRequiredEnv('LANGFLOW_API_KEY'),
    orgId: process.env.LANGFLOW_ORG_ID?.trim() || undefined,
    flowId: getRequiredEnv('LANGFLOW_FLOW_ID'),
  });
}

let langflowServiceInstance: LangflowService | null = null;

function getLangflowService(): LangflowService {
  langflowServiceInstance ??= createLangflowService();
  return langflowServiceInstance;
}

/** Reinicia el cliente (útil tras cambiar .env en desarrollo). */
export function resetLangflowService(): void {
  langflowServiceInstance = null;
}

const langflowService = {
  runFlow(inputValue: string, sessionId?: string) {
    return getLangflowService().runFlow(inputValue, sessionId);
  },
  runFlowWithJSON(jsonData: unknown, sessionId?: string) {
    return getLangflowService().runFlowWithJSON(jsonData, sessionId);
  },
};

export default langflowService;

