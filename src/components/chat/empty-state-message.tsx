type EmptyStateMessageProps = {
  message: string;
};

export function EmptyStateMessage({ message }: EmptyStateMessageProps) {
  return (
    <div className="flex h-full w-full items-center justify-center px-4">
      <div className="text-center max-w-md">
        <p className="text-muted-foreground text-base leading-relaxed">{message}</p>
      </div>
    </div>
  );
}

