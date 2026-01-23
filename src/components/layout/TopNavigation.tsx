import { useLocation } from "react-router-dom";

export function TopNavigation() {
  const location = useLocation();

  const getTitle = () => {
    switch (location.pathname) {
      case "/":
        return "Generate";
      case "/generate":
        return "Generate";
      case "/library":
        return "Projects";
      case "/models":
        return "Models";
      case "/export":
        return "Export";
      case "/settings":
        return "Settings";
      default:
        return "IconGen";
    }
  };

  return (
    <header className="h-14 min-h-[56px] flex items-center px-8 border-b border-ios-separator bg-ios-background sticky top-0 z-10 draggable">
      <h1 className="text-lg font-semibold text-ios-text-primary">{getTitle()}</h1>
    </header>
  );
}
