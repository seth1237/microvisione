import app from "../../../backend/src/app";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function handle(request: Request) {
  return app.fetch(request);
}

export const GET = handle;
export const POST = handle;
export const PUT = handle;
export const PATCH = handle;
export const DELETE = handle;
export const HEAD = handle;
export const OPTIONS = handle;
