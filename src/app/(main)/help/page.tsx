import { Chatbot } from '@/components/help/Chatbot';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function HelpPage() {
  return (
    <div className="container mx-auto h-full">
       <Card className="h-full">
        <CardHeader>
          <CardTitle>Help Center</CardTitle>
          <CardDescription>
            Have a question? Ask our AI assistant for help.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
           <Chatbot />
        </CardContent>
      </Card>
    </div>
  );
}
