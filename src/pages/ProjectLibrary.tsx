import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useProjectStore } from "@/store/projectStore";
import { Trash2, Download, Calendar, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { useState } from "react";

export default function ProjectLibrary() {
    const navigate = useNavigate();
    const { projects, removeProject } = useProjectStore();
    const [search, setSearch] = useState("");

    const filteredProjects = projects.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.prompt.toLowerCase().includes(search.toLowerCase())
    );

    const handleExport = (project: any) => {
        // Navigate to export with the selected image
        // In a real app, we might want to pass the state via location state or global store
        // For now, let's just go to export
        navigate('/export');
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Project Library</h1>
                    <p className="text-ios-text-secondary mt-1">Manage and organize your generated assets.</p>
                </div>
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ios-text-secondary" />
                    <Input
                        placeholder="Search projects..."
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </header>

            {filteredProjects.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 overflow-y-auto pb-10">
                    {filteredProjects.map((project) => (
                        <Card key={project.id} className="group overflow-hidden flex flex-col hover:border-ios-primary/50 transition-all">
                            <div className="aspect-square bg-ios-surface2 relative overflow-hidden">
                                <img
                                    src={project.previewUrl}
                                    alt={project.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                    <Button size="icon" variant="secondary" onClick={() => handleExport(project)}>
                                        <Download className="w-4 h-4" />
                                    </Button>
                                </div>
                            </div>
                            <div className="p-4 flex-1 flex flex-col">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-semibold truncate pr-2" title={project.name}>{project.name}</h3>
                                    <Button
                                        size="icon"
                                        variant="ghost"
                                        className="h-6 w-6 text-ios-text-secondary hover:text-red-500 -mr-2"
                                        onClick={() => removeProject(project.id)}
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                </div>
                                <p className="text-xs text-ios-text-secondary line-clamp-2 mb-3 flex-1" title={project.prompt}>
                                    {project.prompt}
                                </p>
                                <div className="flex items-center gap-1.5 text-[10px] text-ios-text-secondary mt-auto pt-2 border-t border-ios-separator/10">
                                    <Calendar className="w-3 h-3" />
                                    {new Date(project.createdAt).toLocaleDateString()}
                                </div>
                            </div>
                        </Card>
                    ))}
                </div>
            ) : (
                search ? (
                    <div className="flex-1 flex flex-col items-center justify-center text-ios-text-secondary border-2 border-dashed border-ios-separator/20 rounded-2xl m-4">
                        <h3 className="text-lg font-medium mb-1">No results found</h3>
                        <p className="text-sm">Try a different search term</p>
                    </div>
                ) : (
                    <EmptyState type="library" className="flex-1" />
                )
            )}
        </div>
    );
}
