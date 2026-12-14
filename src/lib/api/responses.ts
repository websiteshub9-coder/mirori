import { NextResponse } from "next/server";

export type ApiErrorBody = {
  ok: false;
  error: {
    code: string;
    message: string;
  };
};

export type ApiSuccessBody<T> = {
  ok: true;
  data: T;
};

export function jsonOk<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data } satisfies ApiSuccessBody<T>, init);
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  init?: Omit<ResponseInit, "status">,
) {
  return NextResponse.json(
    {
      ok: false,
      error: { code, message },
    } satisfies ApiErrorBody,
    { ...init, status },
  );
}

export function notImplemented(feature: string) {
  return jsonError(
    501,
    "not_implemented",
    `${feature} is planned and not implemented in Phase 1.`,
  );
}
