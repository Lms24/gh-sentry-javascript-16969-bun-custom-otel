import { getNodeAutoInstrumentations } from "@opentelemetry/auto-instrumentations-node";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { resourceFromAttributes } from "@opentelemetry/resources";
import { NodeSDK } from "@opentelemetry/sdk-node";
import {
  BatchSpanProcessor,
  ConsoleSpanExporter,
  SimpleSpanProcessor,
} from "@opentelemetry/sdk-trace-node";
import {
  ATTR_SERVICE_NAME,
  ATTR_SERVICE_VERSION,
} from "@opentelemetry/semantic-conventions";
import * as Sentry from "@sentry/bun";
import { SentryContextManager } from "@sentry/node-core";
import { SentryPropagator, SentrySampler } from "@sentry/opentelemetry";

const config = {
  RELEASE: "1.0.0",
  NODE_ENV: "production",
  OTEL_EXPORTER_OTLP_ENDPOINT: "http://localhost:4317",
  OTEL_SERVICE_NAME: "my-service",
};

const _sentryClient = Sentry.init({
  dsn: "https://9c36951642233b8a558860733c50ba9e@o447951.ingest.us.sentry.io/4507606469378048",
  sendDefaultPii: true,
  release: config.RELEASE,
  environment: config.NODE_ENV,
  //   defaultIntegrations: false,
  //   integrations: [Sentry.httpIntegration({ spans: false })],
  //   skipOpenTelemetrySetup: true,
  integrations: (ints) =>
    ints
      .filter((i) => i.name !== "Http" && i.name !== "BunServer")
      .concat(Sentry.httpIntegration({ spans: false })),

  //   enabled: ["production", "staging"].includes(config.NODE_ENV),

  beforeSendTransaction: (transaction) => {
    console.log("beforeSendTransaction", transaction);
    return transaction;
  },

  beforeSend: (event) => {
    console.log("beforeSend", event);
    return event;
  },

  debug: true,
});

const instrumentations = getNodeAutoInstrumentations();

console.log("xx", instrumentations);

const sdk = new NodeSDK({
  spanProcessors: [
    // uncomment for debugging
    new SimpleSpanProcessor(new ConsoleSpanExporter()),
    // new BatchSpanProcessor(
    //   new OTLPTraceExporter({
    //     url: config.OTEL_EXPORTER_OTLP_ENDPOINT,
    //     headers: {},
    //   })
    // ),
  ],
  textMapPropagator: new SentryPropagator(),
  contextManager: new SentryContextManager(),
  instrumentations: [instrumentations],
  resource: resourceFromAttributes({
    [ATTR_SERVICE_NAME]: config.OTEL_SERVICE_NAME,
    [ATTR_SERVICE_VERSION]: config.RELEASE,
  }),

  // The sentry sampler disables all trace exports when not using sentry for traces
  //   sampler: _sentryClient ? new SentrySampler(_sentryClient) : undefined,
});

sdk.start();
