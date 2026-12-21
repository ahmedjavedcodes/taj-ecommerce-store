"use client";
import { useEffect } from "react";
import { useCart } from "@/components/bag/BagProvider";

export function ClearCart() {
  const { clear } = useCart();
  useEffect(() => clear(), [clear]);
  return null;
}
