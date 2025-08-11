import { loadSync } from "@grpc/proto-loader";
import {
  loadPackageDefinition,
  Server,
  ServerCredentials,
} from "@grpc/grpc-js";

const PROTO_PATH = "./ratelimit.proto";

// gRPC server – always returns OVER_LIMIT
const packageDef = loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
});
const grpcPkg = loadPackageDefinition(packageDef) as any;
const grpcServer = new Server();

grpcServer.addService(
  grpcPkg.envoy.service.ratelimit.v3.RateLimitService.service,
  {
    ShouldRateLimit: (call: any, cb: any) => {
      console.log("Got request " + JSON.stringify(call.request));
      cb(null, { overall_code: "OVER_LIMIT" });
    },
  },
);

grpcServer.bindAsync(
  "0.0.0.0:18080",
  ServerCredentials.createInsecure(),
  () => {
    console.log("[rls] gRPC RateLimitService listening on :18080");
  },
);

process.on("SIGINT", () => {
  process.exit(1);
});

process.on("SIGTERM", () => {
  process.exit(1);
});
