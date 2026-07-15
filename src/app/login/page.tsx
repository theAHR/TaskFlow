"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Logo } from "@/components/shared/logo";
import { cn } from "@/lib/utils";
import { CheckCircle2, Zap, Users, BarChart3 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("ایمیل نامعتبر است"),
  password: z.string().min(1, "رمز عبور الزامی است"),
});

type LoginForm = z.infer<typeof loginSchema>;

const features = [
  { icon: CheckCircle2, color: "bg-sky-200 text-sky-700", text: "مدیریت وظایف و پروژه‌ها" },
  { icon: Zap, color: "bg-amber-200 text-amber-700", text: "اسپرینت و کانبان" },
  { icon: Users, color: "bg-emerald-200 text-emerald-700", text: "همکاری تیمی" },
  { icon: BarChart3, color: "bg-violet-200 text-violet-700", text: "تحلیل و گزارش" },
];

export default function LoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });

    if (result?.error) {
      setError(result.error);
      setLoading(false);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex bg-background">
      <div className="hidden lg:flex lg:w-1/2 bg-sky-50 border-e border-sky-100 p-12 flex-col justify-between">
        <Logo size="lg" className="[&_span]:text-sky-800" />
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-semibold text-sky-900 leading-tight">
              مدیریت پروژه برای تیم‌های ایرانی
            </h1>
            <p className="text-sky-700/80 mt-3 text-base max-w-md">
              پلتفرم جامع مدیریت پروژه، وظایف و همکاری تیمی
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {features.map(({ icon: Icon, color, text }) => (
              <div key={text} className="flex items-center gap-3 rounded-lg bg-white/70 border border-sky-100 p-3">
                <div className={cn("flex h-9 w-9 items-center justify-center rounded-md", color)}>
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-sm text-sky-800">{text}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-sm text-sky-600/70">© ۱۴۰۵ تسک‌فلو</p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6">
        <Card className="w-full max-w-md elevation-2">
          <CardHeader className="text-center pb-2">
            <div className="lg:hidden flex justify-center mb-4">
              <Logo size="lg" />
            </div>
            <CardTitle className="text-xl">ورود به تسک‌فلو</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">حساب کاربری خود را وارد کنید</p>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">ایمیل</Label>
                <Input id="email" type="email" placeholder="admin@taskflow.ir" dir="ltr" {...register("email")} />
                {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">رمز عبور</Label>
                <Input id="password" type="password" placeholder="••••••••" dir="ltr" {...register("password")} />
                {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
              </div>
              {error && (
                <div className="rounded-md bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "در حال ورود..." : "ورود"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
