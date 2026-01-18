import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Plus, Image, Layers, Upload, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useProjectStore } from "@/store/projectStore";
import * as React from 'react';

export default function Dashboard() {
  const navigate = useNavigate();
  const projects = useProjectStore((state) => state.projects);
  const recentProjects = projects.slice(0, 3);

  const quickActions = [
    { label: "New App Icon", icon: Plus, color: "text-blue-500", bg: "bg-blue-500/10", path: "/generate", action: null },
    { label: "Profile Picture", icon: Image, color: "text-purple-500", bg: "bg-purple-500/10", path: "/generate", action: null },
    { label: "Batch Generate", icon: Layers, color: "text-green-500", bg: "bg-green-500/10", path: "/generate", action: null },
    { label: "Import Reference", icon: Upload, color: "text-orange-500", bg: "bg-orange-500/10", path: null, action: "import" },
  ];

  const handleImportReference = () => {
    window.electron.send('toMain', {
      type: 'IMPORT_REFERENCE_IMAGE',
      payload: {},
    });
  };

  React.useEffect(() => {
    const cleanup = window.electron.on('fromMain', (data: any) => {
      if (data.type === 'REFERENCE_IMAGE_IMPORTED') {
        const { image, path: imagePath } = data.payload;
        const fileName = imagePath.split(/[/\\]/).pop() || 'Reference Image';
        
        // Add to project store as a reference image
        const addProject = useProjectStore.getState().addProject;
        addProject({
          name: `Reference: ${fileName}`,
          type: 'image',
          previewUrl: image,
          prompt: '',
        });
        
        // Navigate to library to show the imported image
        navigate('/library');
      }
    });

    return cleanup;
  }, [navigate]);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Good Morning, Creator</h1>
        <p className="text-ios-text-secondary mt-1">Ready to forge some new assets?</p>
      </header>

      {/* Quick Actions */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickActions.map((action, i) => (
          <button 
            key={i} 
            onClick={() => {
              if (action.action === 'import') {
                handleImportReference();
              } else if (action.path) {
                navigate(action.path);
              }
            }}
            className="flex flex-col items-center justify-center p-6 rounded-2xl bg-ios-surface hover:bg-ios-surface/80 border border-ios-separator/20 transition-all hover:scale-[1.02] active:scale-95 group shadow-sm"
          >
            <div className={`p-4 rounded-full ${action.bg} mb-3 group-hover:scale-110 transition-transform`}>
              <action.icon className={`w-8 h-8 ${action.color}`} />
            </div>
            <span className="font-medium text-ios-text-primary">{action.label}</span>
          </button>
        ))}
      </section>

      {/* Recent Projects */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Recent Projects</h2>
          <Button variant="ghost" size="sm" className="text-ios-primary" onClick={() => navigate('/library')}>
            View All <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
        
        {recentProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {recentProjects.map((project) => (
                    <Card 
                        key={project.id} 
                        className="overflow-hidden hover:border-ios-primary/50 transition-colors cursor-pointer group"
                        onClick={() => navigate('/library')}
                    >
                        <div className="aspect-video bg-ios-surface2 relative">
                            <img 
                                src={project.previewUrl} 
                                alt={project.name} 
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="p-4">
                            <h3 className="font-semibold group-hover:text-ios-primary transition-colors truncate">{project.name}</h3>
                            <p className="text-xs text-ios-text-secondary mt-1">
                                {project.type === 'icon' ? 'App Icon' : 'Image'} • {new Date(project.createdAt).toLocaleDateString()}
                            </p>
                        </div>
                    </Card>
                ))}
            </div>
        ) : (
            <div className="text-center py-12 bg-ios-surface/30 rounded-2xl border border-dashed border-ios-separator">
                <p className="text-ios-text-secondary">No recent projects. Start creating!</p>
                <Button variant="outline" className="mt-4" onClick={() => navigate('/generate')}>
                    Create New
                </Button>
            </div>
        )}
      </section>
    </div>
  )
}
