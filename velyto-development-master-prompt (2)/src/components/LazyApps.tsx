"use client";

import dynamic from "next/dynamic";

const loading = () => <p className="muted text-sm">Loading…</p>;

export const LazyShop = dynamic(() => import("./ShopBuilder"), { ssr: false, loading });
export const LazyStudy = dynamic(() => import("./StudyApp"), { ssr: false, loading });
export const LazyBusiness = dynamic(() => import("./BusinessBuilder"), { ssr: false, loading });
