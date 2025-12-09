"use client";

import { FileText, MessageSquare, Sparkles, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { Card } from "@/components/ui/card";

const suggestions = [
  {
    icon: FileText,
    title: "Resume Overview",
    description: "Get a comprehensive summary of your resume",
  },
  {
    icon: Sparkles,
    title: "Technical Fit",
    description: "Analyze your technical skills for a role",
  },
  {
    icon: MessageSquare,
    title: "Interview Prep",
    description: "Practice interview questions based on your experience",
  },
  {
    icon: Upload,
    title: "Resume Tailoring",
    description: "Customize your resume for specific job postings",
  },
];

export function WelcomeScreen({ onSuggestionClick }: { onSuggestionClick?: (suggestion: string) => void }) {
  const router = useRouter();

  const handleSuggestionClick = (suggestion: string) => {
    if (onSuggestionClick) {
      onSuggestionClick(suggestion);
    } else {
      // Default: navigate to first conversation or create new
      router.push("/chat/1");
    }
  };

  return (
    <div className="flex h-full flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl space-y-10">
        <div className="space-y-3 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <h1 className="text-4xl font-semibold">Resume RAG Assistant</h1>
          <p className="text-lg text-muted-foreground">
            Upload your resume (up to 500 KB) and start chatting with AI powered by your experience
          </p>
        </div>

        <div className="space-y-4">
          <h2 className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
            Suggestions
          </h2>
          <div className="grid gap-3">
            {suggestions.map((suggestion) => {
              const Icon = suggestion.icon;
              return (
                <Card
                  key={suggestion.title}
                  className="cursor-pointer p-5 text-left transition-all hover:bg-muted/50 hover:shadow-md"
                  onClick={() => handleSuggestionClick(suggestion.title)}
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 space-y-1">
                      <h3 className="font-semibold">{suggestion.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {suggestion.description}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

