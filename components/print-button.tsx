"use client";

import { Printer } from "lucide-react";

import { Button } from "@/components/button";

export const PrintButton = () => (
  <Button look="secondary" onClick={() => window.print()}>
    <Printer className="size-4" aria-hidden />
    Save as PDF
  </Button>
);
