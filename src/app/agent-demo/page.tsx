// app/agent-demo/page.tsx
import { AgentChat } from '@/components/ui/agent-chat';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { Sparkles, MessageCircle, Bot, Zap } from 'lucide-react';

export default async function AgentDemoPage() {
  const session = await getServerSession(authOptions);
  
  if (!session?.user?.id) {
    redirect('/login');
  }

  const features = [
    {
      icon: <MessageCircle className="w-5 h-5" />,
      title: "Natural Conversations",
      description: "Chat naturally with AI about your career goals and job preferences"
    },
    {
      icon: <Bot className="w-5 h-5" />,
      title: "Intelligent Matching",
      description: "Get personalized job recommendations with AI-powered match scores"
    },
    {
      icon: <Sparkles className="w-5 h-5" />,
      title: "LinkedIn Integration",
      description: "Connect your LinkedIn for enhanced job discovery and networking"
    },
    {
      icon: <Zap className="w-5 h-5" />,
      title: "Instant Actions",
      description: "Save jobs and apply directly through the chat interface"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      <div className="container mx-auto py-8 px-4">
        {/* Header Section */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full shadow-sm mb-4">
            <div className="w-6 h-6 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg flex items-center justify-center">
              <Sparkles className="w-3 h-3 text-white" />
            </div>
            <span className="text-sm font-medium text-gray-700">Enhanced AI Chat Experience</span>
          </div>
          
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent mb-4">
            TailorAI Job Search Agent
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Experience the future of job searching with our intelligent conversational AI. 
            Get personalized recommendations, application assistance, and career guidance.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200/50 hover:shadow-md transition-all duration-200">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white mb-4">
                {feature.icon}
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-600">{feature.description}</p>
            </div>
          ))}
        </div>
        
        {/* Chat Interface */}
        <div className="max-w-5xl mx-auto">
          <AgentChat 
            userId={session.user.id}
            className="rounded-2xl shadow-2xl border border-gray-200/50 h-[800px] overflow-hidden"
          />
        </div>

        {/* Additional Info */}
        <div className="max-w-4xl mx-auto mt-8 text-center">
          <div className="bg-white/60 backdrop-blur-sm rounded-xl p-6 border border-gray-200/50">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">Try These Example Queries</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
              <div className="bg-white rounded-lg p-3 text-left border border-gray-100">
                &ldquo;Find remote software engineer positions with $120k+ salary&rdquo;
              </div>
              <div className="bg-white rounded-lg p-3 text-left border border-gray-100">
                &ldquo;Help me tailor my resume for data science roles&rdquo;
              </div>
              <div className="bg-white rounded-lg p-3 text-left border border-gray-100">
                &ldquo;What are the best tech companies for work-life balance?&rdquo;
              </div>
              <div className="bg-white rounded-lg p-3 text-left border border-gray-100">
                &ldquo;Show me frontend developer jobs in New York&rdquo;
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}