import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ReportStatusBadge } from "@/components/status-badge";

describe("리포트 상태", () => {
  it("제출 완료를 파란 배지와 상태명으로 표시한다", () => {
    const markup = renderToStaticMarkup(<ReportStatusBadge status="submitted" />);
    expect(markup).toContain("bg-accent/10 text-accent");
    expect(markup).toContain("제출 완료");
    expect(markup).toContain("리포트 상태");
  });
});
