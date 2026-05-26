import React, { useState } from "react";
import { BlockType } from "@shared/types";
import { BLOCK_METADATA } from "../canvas/CustomBlockNode";
import { Search, ChevronDown, ChevronRight, Sparkles } from "lucide-react";

interface SidebarBlockItem {
  type: BlockType;
  name: string;
  description: string;
}

interface CategorySection {
  id: string;
  name: string;
  colorClass: string;
  bgDotClass: string;
  items: SidebarBlockItem[];
}

export const BlockLibrary: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [collapsedCategories, setCollapsedCategories] = useState<Record<string, boolean>>({
    triggers: false,
    actions: false,
    ai: false,
    logic: false,
  });

  const categories: CategorySection[] = [
    {
      id: "triggers",
      name: "⚡ Triggers",
      colorClass: "text-violet-600 bg-violet-50 border-violet-100",
      bgDotClass: "bg-violet-500",
      items: [
        { type: "trigger_schedule", name: "Schedule Timer", description: "Trigger workflow periodically" },
        { type: "trigger_webhook", name: "Webhook Hook", description: "Trigger via standard HTTP POST" },
        { type: "trigger_email", name: "New Email Received", description: "Trigger on inbound email message" },
      ],
    },
    {
      id: "actions",
      name: "🔧 Actions",
      colorClass: "text-blue-600 bg-blue-50 border-blue-100",
      bgDotClass: "bg-blue-500",
      items: [
        { type: "action_http", name: "HTTP Request", description: "Send custom REST API call" },
        { type: "action_email", name: "Send Email Notification", description: "Deliver custom email alert" },
        { type: "action_slack", name: "Slack Channel Message", description: "Post content to Slack channel" },
      ],
    },
    {
      id: "ai",
      name: "🤖 AI Steps",
      colorClass: "text-teal-600 bg-teal-50 border-teal-100",
      bgDotClass: "bg-teal-500",
      items: [
        { type: "ai_summarise", name: "AI Summarise", description: "Generate custom tone summarizations" },
        { type: "ai_classify", name: "AI Classify Text", description: "Route or tag text to categories" },
        { type: "ai_generate", name: "AI Generate Content", description: "Expand prompts into text responses" },
      ],
    },
    {
      id: "logic",
      name: "🔀 Logic Gates",
      colorClass: "text-amber-600 bg-amber-50 border-amber-100",
      bgDotClass: "bg-amber-500",
      items: [
        { type: "logic_if", name: "If / Else gate", description: "Split flows using conditional operators" },
        { type: "logic_loop", name: "Loop Array Sequence", description: "Iterate target list execution" },
        { type: "logic_filter", name: "Filter Data List", description: "Filter arrays by query matches" },
      ],
    },
  ];

  const toggleCategory = (id: string) => {
    setCollapsedCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const onDragStart = (event: React.DragEvent, blockType: BlockType) => {
    event.dataTransfer.setData("application/reactflow", blockType);
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <aside
      id="sidebar-block-library"
      className="flex h-full w-[280px] flex-col border-r border-zinc-200 bg-white shadow-sm"
    >
      {/* Sidebar Header */}
      <div className="border-b border-zinc-100 p-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white font-extrabold shadow-[0_2px_8px_rgba(124,58,237,0.3)]">
            ⚡
          </div>
          <div>
            <h1 className="font-extrabold text-[15px] tracking-tight text-zinc-900 leading-none">
              Blockflow
            </h1>
            <span className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              Visual Orchestrator
            </span>
          </div>
        </div>

        {/* Real-time search */}
        <div className="relative mt-4">
          <Search className="absolute left-3 top-2.5 text-zinc-400" size={16} />
          <input
            id="sidebar-search-input"
            type="text"
            placeholder="Search blocks..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-lg border border-zinc-200 py-1.5 pl-9 pr-3 text-[13px] font-medium text-zinc-700 outline-none placeholder:text-zinc-400 focus:border-violet-500 focus:ring-1 focus:ring-violet-500 transition-all"
          />
        </div>
      </div>

      {/* Collapsible Block Library Content */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        {categories.map((cat) => {
          // Filter items based on search query
          const filteredItems = cat.items.filter(
            (item) =>
              item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
              item.description.toLowerCase().includes(searchQuery.toLowerCase())
          );

          if (filteredItems.length === 0) return null;

          const isCollapsed = collapsedCategories[cat.id];

          return (
            <div key={cat.id} className="space-y-1">
              {/* Category Header */}
              <button
                id={`btn-collapse-${cat.id}`}
                onClick={() => toggleCategory(cat.id)}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left border ${cat.colorClass} transition-colors`}
              >
                <span className="text-[12px] font-bold tracking-tight">{cat.name}</span>
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
              </button>

              {/* Items List */}
              {!isCollapsed && (
                <div className="space-y-1 pt-1">
                  {filteredItems.map((item) => {
                    const meta = BLOCK_METADATA[item.type];
                    const Icon = meta ? meta.icon : Sparkles;

                    return (
                      <div
                        key={item.type}
                        id={`library-item-${item.type}`}
                        draggable
                        onDragStart={(e) => onDragStart(e, item.type)}
                        className="group flex cursor-grab items-start gap-3 rounded-lg border border-transparent bg-zinc-50 p-2.5 transition-all duration-150 hover:scale-[0.99] hover:border-zinc-200 hover:bg-white hover:shadow-sm active:cursor-grabbing"
                      >
                        {/* Icon */}
                        <div
                          className={`mt-0.5 rounded-md p-1.5 text-white ${
                            meta ? meta.bgClass : "bg-zinc-100"
                          } ${meta ? meta.colorClass : "text-zinc-500"}`}
                        >
                          <Icon size={14} strokeWidth={2.5} />
                        </div>

                        {/* Text */}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-[13px] font-bold tracking-tight text-zinc-800 leading-snug group-hover:text-violet-600 transition-colors">
                            {item.name}
                          </h4>
                          <p className="text-[11px] font-medium text-zinc-400 leading-normal truncate">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
};

export default BlockLibrary;
