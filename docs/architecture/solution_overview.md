# ATLAS — Desenho Geral da Solução

> **Versão:** v1.0.0 · **Versão Interativa:** [atlas_architecture.html](./atlas_architecture.html) · **Documentos relacionados:** [`architecture.md`](../../architecture.md) · [`constitution.md`](../../constitution.md) · [`aws_cost_estimate.md`](./aws_cost_estimate.md)

---

## 1. Visão Macro da Arquitetura

O **ATLAS** (*Agentic Tiered Lightweight Advisory System*) organiza-se em **6 fronteiras técnicas** (**Front, API, Agent, RAG, MCP e Infra**) suportadas por uma camada transversal de **Segurança (Dual-Layer Guardrails)**, **Observabilidade** e **Avaliações GenAI**.

```mermaid
flowchart TB
    subgraph L1["1. Cliente, Frontend & Ingresso"]
        User["Gerente Bancário<br/>(Usuário · Aprovador HITL)"]
        Front["Frontend Next.js / React Chat<br/>3.frontend · SSE · Citações · Cards HITL"]
        Ingress["Ngrok Static Tunnel / AWS ALB<br/>tusk-humid-swifter.ngrok-free.dev → :8000"]
    end

    subgraph L2["2. API Gateway & Segurança (Dual-Layer Guardrails)"]
        InGuard["Input Guardrail & Sanitização<br/>2.src/security · Anti Prompt Injection"]
        Gateway["FastAPI ASGI Gateway<br/>2.src/api · OpenAPI · SSE · Auth · Correlation ID"]
        OutGuard["Output Guardrail & PII Masking<br/>2.src/security · Mascaramento CPF/Conta"]
    end

    subgraph L3["3. Orquestração Agêntica"]
        Router["Semantic Intent Router<br/>2.src/agent/router · JSON Schema"]
        Graph["LangGraph StateGraph<br/>2.src/agent/graph · Ciclos · HITL Checkpoint"]
        Validator["Validator / Critic Node<br/>2.src/agent/guardrails · Grounding · Policy Gate"]
    end

    subgraph L4A["4A. Conhecimento (RAG)"]
        RAG["RAG Pipeline · ChromaDB / OpenSearch<br/>2.src/rag"]
        Corpus["Normativos Públicos BACEN / CMN<br/>8.docs/knowledge"]
    end

    subgraph L4B["4B. Ferramentas Determinísticas (MCP)"]
        MCP["6 Servidores MCP Tipados (2.src/mcp)<br/>Customer · Loan · Insurance · Consortium · Tariff · Ticket"]
        Fixtures["Base Sintética de Clientes & Histórico<br/>2.src/data/fixtures"]
    end

    subgraph L4C["4C. Foundation Models"]
        LLM["Ollama Local / Provider Abstrato<br/>2.src/providers<br/>qwen2.5:7b-instruct · nomic-embed-text"]
    end

    User <--> Front
    Front --> Ingress
    Ingress --> InGuard
    InGuard --> Gateway
    Gateway --> Router
    Router --> Graph
    Graph --> Validator
    Validator --> Gateway
    Gateway --> OutGuard
    OutGuard -. "SSE Streaming" .-> Front

    Graph --> RAG
    RAG --> Corpus
    RAG --> LLM
    Graph --> MCP
    MCP --> Fixtures
    Graph <--> LLM
    Validator -. "Bloqueia ação sem HITL" .-> MCP
```

---

## 2. Fronteiras e Mapeamento no Repositório

| Fronteira | Responsabilidade Principal | Caminho no Repositório | Local (Dev) | Alternativa AWS (Terraform) |
| :--- | :--- | :--- | :--- | :--- |
| **1. Front** | Chat conversacional SSE, citações jurídicas, status de tools e cards HITL | `3.frontend/` | Next.js (`:3000`) / Vercel | Vercel / CloudFront |
| **2. API & Segurança** | Contratos OpenAPI, auth simulada, Correlation ID, Input/Output Guardrails | `2.src/api/`, `2.src/security/` | FastAPI (`:8000`) + Ngrok | ALB + WAF + ECS Fargate |
| **3. Agent** | Intent Router tipado, LangGraph StateGraph, controle de ciclos e Validator/Critic | `2.src/agent/` | Ollama (`qwen2.5:7b-instruct`) | ECS Fargate + Provider LLM |
| **4. RAG** | Ingestão, chunking, embeddings e busca semântica com citação obrigatória | `2.src/rag/`, `8.docs/knowledge/` | ChromaDB + `nomic-embed-text` | OpenSearch Serverless + S3 |
| **5. MCP** | 6 servidores determinísticos sobre dados 100% sintéticos | `2.src/mcp/`, `2.src/data/` | MCP local + Fixtures JSON | Containers ECS + DB/Secrets |
| **6. Infra & Ops** | Empacotamento, telemetria Prometheus, testes e evals GenAI | `5.infra/`, `6.ops/`, `4.tests/`, `7.evals/` | Docker Compose + `/metrics` | Terraform IaC + CloudWatch + X-Ray |

---

## 3. Fluxos Principais de Execução

1. **RAG Regulatório (`Intent: Knowledge`)**: Gerente consulta norma BACEN/CMN → Input Guardrail → Intent Router → LangGraph aciona ChromaDB + `nomic-embed-text` → Ollama sintetiza resposta → Validator/Critic confirma citação e grounding → Output Guardrail mascara PII → SSE para o Frontend.
2. **Simulação Financeira (`Intent: Simulation` / `Query`)**: Cálculos financeiros são delegados aos servidores MCP determinísticos (`Customer`, `Loan`, `Insurance`, `Consortium`, `Tariff`) sobre a base sintética (`2.src/data/fixtures`), evitando estimativas imprecisas do LLM.
3. **Ação Sensível com HITL (`Intent: Action`)**: Ações mutáveis (como `MCP Ticket Server`) pausam no checkpoint do LangGraph, exibem card de confirmação no React Chat e só executam após aprovação explícita do gerente validada pelo Validator/Critic.
4. **Bloqueio de Segurança (*Security by Default*)**: Tentativas de *prompt injection* são barradas no Input Guardrail antes do agente; tentativas de execução de ação sem aprovação humana são rejeitadas pelo Validator/Critic com registro em log de auditoria.

---

## 4. Como abrir o diagrama interativo

Abra [docs/architecture/atlas_architecture.html](./atlas_architecture.html) diretamente no navegador (funciona 100% offline, com alternância entre tema escuro/claro, simulação animada dos 4 fluxos, troca entre Local e AWS e inspetor clicável de cada componente).
