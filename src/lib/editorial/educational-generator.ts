import { randomUUID } from 'crypto';
import { EducationalFeature, EducationalFeatureSchema } from './types';
import { GeminiEditorialClient } from './gemini-client';

const CURATED_EDUCATIONAL_TOPICS = [
  {
    topic: 'Key-Value (KV) Cache Compression in Transformer Inference',
    kicker: 'SYSTEMS ARCHITECTURE',
    sampleExample: 'Pre-computing attention matrices for historical prompt tokens so generating the 1,000th token does not re-compute tokens 1 through 999.',
  },
  {
    topic: 'Raft Distributed Consensus and Leader Election',
    kicker: 'DISTRIBUTED SYSTEMS',
    sampleExample: 'How nodes in databases like etcd elect a leader with randomized election timers to prevent split-brain quorums.',
  },
  {
    topic: 'Affine Type Systems and Rust Borrow Checker Mechanics',
    kicker: 'COMPILER ENGINEERING',
    sampleExample: 'Tracking value ownership at compile-time to guarantee memory safety without garbage collection pauses.',
  },
  {
    topic: 'Quantization Mechanics: FP16 to INT4 Matrix Multiplication',
    kicker: 'MACHINE LEARNING EFFICIENCY',
    sampleExample: 'Representing continuous weights on integer grids to fit a 70B parameter model inside consumer workstation memory.',
  },
  {
    topic: 'Vector Embeddings and High-Dimensional Cosine Proximity',
    kicker: 'INFORMATION RETRIEVAL',
    sampleExample: 'Projecting words into 1536-dimensional latent space so semantically related terms cluster geometrically.',
  },
];

export async function generateDailyEducationalFeature(
  client: GeminiEditorialClient,
  dateString: string
): Promise<EducationalFeature> {
  // Deterministic topic rotation based on date hash
  const dateHash = Array.from(dateString).reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const selectedTopic = CURATED_EDUCATIONAL_TOPICS[dateHash % CURATED_EDUCATIONAL_TOPICS.length];

  const systemInstruction = `You are a distinguished senior software educator writing the daily intellectual lesson for "The Morning Edition".
Explain the assigned computer science or AI engineering concept in clear, dignified, beginner-friendly terms.
Use a concrete practical example or mental model.
Output strictly valid JSON matching the requested schema.
Ensure isEducationalOnly is true.`;

  const prompt = `Generate a daily educational feature for the following computer science topic:
Topic: ${selectedTopic.topic}
Kicker: ${selectedTopic.kicker}
Context Idea: ${selectedTopic.sampleExample}

Output JSON schema:
{
  "id": "uuid",
  "headline": "concise headline",
  "editorialHeadline": "elegant broadsheet headline",
  "kicker": "${selectedTopic.kicker}",
  "topic": "${selectedTopic.topic}",
  "summary": "120-150 words clearly explaining the concept in accessible prose",
  "whyItMatters": "1-2 sentences on practical engineering significance",
  "practicalExample": "concrete real-world code or system analogy",
  "educationalTakeaways": ["3-4 clear takeaways"],
  "readingTimeMinutes": 3,
  "publisher": "The Morning Edition Intellectual Desk",
  "sourceUrl": "https://github.com/the-morning-edition",
  "originalPublishedAt": "${new Date().toISOString()}",
  "isEducationalOnly": true
}`;

  const fallbackData: EducationalFeature = {
    id: randomUUID(),
    headline: `Understanding ${selectedTopic.topic}`,
    editorialHeadline: `The Foundations of Modern Computing: How ${selectedTopic.topic} Solves Real-World Latency`,
    kicker: selectedTopic.kicker,
    topic: selectedTopic.topic,
    summary: `In modern computational architectures, ${selectedTopic.topic.toLowerCase()} addresses fundamental efficiency constraints. Rather than repeating expensive operations or risking inconsistent state across machines, engineers employ structured algorithms that bound complexity. Understanding this mechanism demystifies why contemporary production systems achieve high throughput and fault tolerance under heavy load.`,
    whyItMatters: `Mastery of this foundational pattern separates engineers who merely use frameworks from architects who can optimize mission-critical infrastructure.`,
    practicalExample: selectedTopic.sampleExample,
    educationalTakeaways: [
      'Foundational Problem: Identifies why naive implementations encounter prohibitive scaling bottlenecks.',
      'Core Mechanism: Employs disciplined state management and mathematical bounds to maintain consistency.',
      'Practical Implication: Directly improves latency, hardware utilization, and engineering predictability.',
    ],
    readingTimeMinutes: 3,
    publisher: 'The Morning Edition Intellectual Desk',
    sourceUrl: 'https://github.com/the-morning-edition',
    originalPublishedAt: new Date().toISOString(),
    isEducationalOnly: true,
  };

  const response = await client.generateStructured(
    prompt,
    systemInstruction,
    EducationalFeatureSchema,
    fallbackData
  );

  return response.data;
}
