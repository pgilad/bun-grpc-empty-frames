# Bun GRPC Empty Frames Bug Reproducce

Under Bun, Envoy observes many consecutive empty DATA frames and never receives proper trailers/END_STREAM, then aborts the stream with PROTOCOL_ERROR (“Too many consecutive frames with an empty payload”). Node does not exhibit this.

## Overview

@grpc/grpc-js server on Bun emits repeated empty HTTP/2 DATA frames and no trailers; Envoy aborts with PROTOCOL_ERROR

- Bun version: 1.2.20
- Envoy Proxy: v1.34.3
- @grpc/grpc-js: 1.13.4
- @grpc/proto-loader: 0.8.0

Observed from envoy-proxy logs (running in log-level=trace)

```text
error reading frame: Too many consecutive frames with an empty payload
upstream reset: protocol error
```

See [full-log](./logs/envoy-log.txt)

**Expected**:

Bun path should behave like Node: send one DATA frame with the gRPC message and HTTP/2 trailers (grpc-status: 0) followed by END_STREAM; Envoy should return 429.

**Notes**:

- grpcurl may appear to “work” because it tolerates the empty DATA frames and waits for trailers; Envoy is stricter and enforces an empty-frame guardrail.
- This likely sits in Bun’s Node-compat http2 server implementation used by @grpc/grpc-js.

## Components

- **Envoy Proxy**: Acts as the frontend proxy with rate limiting enabled
- **Rate Limiter (Node.js)**: Rate limiting service implemented with Node.js
- **Rate Limiter (Bun)**: Rate limiting service implemented with Bun runtime
- **Echo Service**: Simple backend service responding to requests (required by Envoy)

## Running the Services

```bash
docker compose up -d --build
```

## Testing Rate Limiting

Send requests to either endpoint to observe rate limiting behavior:

```bash

# Test bun server - returns 500 server error
curl -v http://localhost:10000/

# Test Node.js server - returns 429 as expected
curl -v http://localhost:10001/
```

## License

MIT
