"use client";

import { useEffect, useState } from "react";
import Loader from "@/components/Loader";
import AuthForm from "@/components/AuthForm";

export default function Home() {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // بررسی token قبل از نمایش لودر
    const token = localStorage.getItem("token");
    if (token) {
      // اگر token وجود دارد، مستقیماً redirect کن
      window.location.href = "/video-call";
      return;
    }

    // لودر دقیقاً 3 ثانیه نمایش داده شود
    const timer = setTimeout(() => {
      setLoading(false);
    }, 3000);

    return () => {
      clearTimeout(timer);
    };
  }, []);

  if (loading) {
    return <Loader />;
  }

  return <AuthForm />;
}
