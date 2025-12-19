import { Chatbot } from '@/components/help/Chatbot';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HelpPage() {
  return (
    <div className="container mx-auto flex h-[calc(100vh-8rem)] flex-col">
      <Card className="flex flex-1 flex-col">
        <CardHeader>
          <CardTitle>Help Center</CardTitle>
          <CardDescription>
            Have a question? Our AI assistant is here to help you 24/7.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex-1 overflow-hidden">
          <Chatbot />
        </CardContent>
      </Card>
    </div>
  );
}
