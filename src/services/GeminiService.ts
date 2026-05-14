/**
 * Serviço para comunicação com a Gemini API
 * Centraliza os prompts para categorização de transações e análise financeira.
 */

export class GeminiService {
  private apiKey: string;

  constructor() {
    // Para uso real, configure a NEXT_PUBLIC_GEMINI_API_KEY no arquivo .env.local
    this.apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  }

  /**
   * Categoriza uma transação com base na descrição (ex: 'Uber Eats', 'Netflix', 'Salário')
   */
  async categorizeTransaction(description: string): Promise<{ category: string, confidence: number }> {
    if (!this.apiKey) {
      console.warn('Gemini API Key não encontrada. Usando dados fictícios (mock).');
      return this.mockCategorize(description);
    }

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: `Classifique a seguinte descrição de transação financeira em exatamente uma destas categorias: Alimentação, Transporte, Entretenimento, Utilidades, Salário, Compras, Saúde, Outros. Descrição: "${description}". Retorne no formato JSON: {"category": "String", "confidence": "Numero entre 0 e 1"}. Não retorne nenhum outro texto ou markdown.`
            }]
          }]
        })
      });

      const data = await response.json();
      const textResponse = data.candidates[0].content.parts[0].text;
      // Remover possíveis marcadores de markdown
      const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      return JSON.parse(cleanJson);
    } catch (error) {
      console.error('Erro ao categorizar transação:', error);
      return { category: 'Outros', confidence: 0 };
    }
  }

  /**
   * Prevê o próximo gasto provável do usuário baseado no histórico
   * No MVP, simularemos essa resposta para o frontend
   */
  async predictNextExpense(recentTransactions: any[]): Promise<string> {
    if (!this.apiKey || recentTransactions.length === 0) {
      return "Spotify Premium (R$ 21,90)";
    }
    
    // Na versão final, enviar as últimas transações para o Gemini analisar padrões de repetição
    return "Netflix (R$ 39,90)";
  }

  /**
   * Processa uma imagem de nota fiscal (OCR)
   */
  async processReceiptImage(base64Image: string): Promise<any> {
    if (!this.apiKey) {
      console.warn('Gemini API Key não encontrada. Usando dados fictícios (mock).');
      return {
        amount: 145.50,
        merchant: "Supermercado XYZ",
        date: new Date().toISOString(),
        category: "Alimentação"
      };
    }

    // Integração com gemini-1.5-pro ou flash para visão
    throw new Error('Ainda não implementado');
  }

  private mockCategorize(description: string) {
    const lowerDesc = description.toLowerCase();
    if (lowerDesc.includes('uber') || lowerDesc.includes('gas')) return { category: 'Transporte', confidence: 0.9 };
    if (lowerDesc.includes('ifood') || lowerDesc.includes('eats') || lowerDesc.includes('mercado')) return { category: 'Alimentação', confidence: 0.85 };
    if (lowerDesc.includes('netflix') || lowerDesc.includes('spotify')) return { category: 'Entretenimento', confidence: 0.95 };
    if (lowerDesc.includes('salário') || lowerDesc.includes('pix')) return { category: 'Salário', confidence: 0.8 };
    return { category: 'Outros', confidence: 0.5 };
  }
}

export const geminiService = new GeminiService();
