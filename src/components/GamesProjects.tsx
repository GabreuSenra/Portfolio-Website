import { useState } from "react";
import { PUBLISHED_GAMES } from "@/data/published-games";
import { ExternalLink, Gamepad2, Github, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const GamesProjects = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>("todos");

  const categories = [
    { id: "todos", label: "Todos os Projetos" },
    { id: "jogos", label: "Jogos" },
  ];


  const openLink = (url: string) => {
    window.open(url, '_blank');
  };

  const filteredProjects = selectedCategory === "todos"
    ? PUBLISHED_GAMES
    : PUBLISHED_GAMES.filter(project => project.category === selectedCategory);

  return (
    <section id="projetos" className="py-24 relative">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Published <span className="text-gradient-primary">Games</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-12">
            A selection of my most recent projects
          </p>
        </div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project, index) => (
            <div
              key={project.id}
              className={`glass rounded-2xl overflow-hidden hover-lift group animate-fade-in ${project.featured ? "md:col-span-2 lg:col-span-1" : ""
                }`}
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              {/* Imagem do projeto */}
              <div className="relative h-48 bg-gradient-card overflow-hidden">
                <div className="w-full h-full bg-muted/20 flex items-center justify-center text-muted-foreground">
                  {project.image
                    ? <img src={project.image}></img>
                    : <Gamepad2 aria-hidden="true" className="h-12 w-12" />}
                </div>

                {/* Overlay on Hover */}
                {project.liveUrl && <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
                  <Button onClick={() => openLink(project.liveUrl)} size="sm" className="bg-gradient-primary">
                    <ExternalLink className="h-4 w-4 mr-2" />
                    Ver Site
                  </Button>
                  {project.playable ? (
                    <Button onClick={() => openLink(project.gameUrl)} size="sm" variant="outline">
                      <Play className="h-4 w-4 mr-2" />
                      Jogar
                    </Button>
                  ) : (
                    project.codeAccess && (
                      <Button onClick={() => openLink(project.githubUrl)} size="sm" variant="outline">
                        <Github className="h-4 w-4 mr-2" />
                        Código
                      </Button>
                    )
                  )}
                </div>}
              </div>

              {/* Project Info */}
              <div className="p-6">
                <div className="flex items-center gap-2 mb-3">
                  <h3 className="text-xl font-semibold group-hover:text-gradient-primary transition-all duration-300">
                    {project.title}
                  </h3>
                  {project.featured && (
                    <Badge variant="outline" className="border-secondary text-secondary">
                      Destaque
                    </Badge>
                  )}
                </div>

                <p className="text-muted-foreground mb-4 leading-relaxed">
                  {project.description}
                </p>

                {/* Technologies */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-medium border border-primary/20"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3">
                  <Button onClick={() => openLink(project.liveUrl)} disabled={!project.liveUrl} variant="outline" size="sm" className="flex-1">
                    {project.liveUrl && <ExternalLink className="h-4 w-4 mr-2" />}
                    {project.liveUrl ? "Ver Projeto" : "Link TBD"}
                  </Button>
                  {project.codeAccess && (
                    <Button onClick={() => openLink(project.githubUrl)} variant="outline" size="sm">
                      <Github className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                  
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};