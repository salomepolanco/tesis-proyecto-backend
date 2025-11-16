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
   * Ejecuta un flujo de Langflow con el input proporcionado (texto)
   */
  async runFlow(inputValue: string, sessionId?: string): Promise<string> {
    const endpoint = `/api/v1/run/${this.flowId}`;
    const url = `${this.baseURL}${endpoint}`;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${this.apiKey}`,
    };

    if (this.orgId) {
      headers['X-DataStax-Current-Org'] = this.orgId;
    }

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

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'Authorization': `Bearer ${this.apiKey}`,
    };

    if (this.orgId) {
      headers['X-DataStax-Current-Org'] = this.orgId;
    }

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

// Crear instancia del servicio con configuración desde variables de entorno
// Valores por defecto (deberían estar en .env en producción)
const langflowService = new LangflowService({
  baseURL: process.env.LANGFLOW_BASE_URL || 'https://aws-us-east-2.langflow.datastax.com/lf/07571f20-231a-4185-a1f4-8df17c861971',
  apiKey: process.env.LANGFLOW_API_KEY || 'AstraCS:rGfGyhPDwWpmzbwBpwWyuEKY:38932156e893f8a6658c7f2e3e2f1c7b2265bd264680678bbb50124d572e4529',
  orgId: process.env.LANGFLOW_ORG_ID || 'af46d4b7-e0b0-4377-b265-703ea8a67948',
  flowId: process.env.LANGFLOW_FLOW_ID || '85a4587b-be74-432b-9a05-26e9045b4110',
});

export default langflowService;

