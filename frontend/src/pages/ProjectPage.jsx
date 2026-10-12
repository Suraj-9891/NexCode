import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { AnimatePresence, motion } from 'motion/react';
import { 
  FiFolder, 
  FiCode, 
  FiEye, 
  FiMaximize2, 
  FiMinimize2 
} from 'react-icons/fi';
import { RiRobot2Line, RiTerminalBoxLine } from 'react-icons/ri';
import TopBar from '../components/TopBar';
import ActivityBar from '../components/ActivityBar';
import Explorer from '../components/Explorer';
import Editor from '../components/Editor';
import Preview from '../components/Preview';
import BottomPanel from '../components/BottomPanel';
import AiChat from '../components/AiChat';
import { getProjectById } from '../features/project';
import { setCurrentProject } from '../redux/projectSlice';
import { getTree } from '../features/file';

function ProjectPage() {
  const { id } = useParams();
  const [showExplorer, setShowExplorer] = useState(true);
  const [showAiChat, setShowAiChat] = useState(true);
  const [showPreview, setShowPreview] = useState(false);
  const [isPreviewFullScreen, setIsPreviewFullScreen] = useState(false);
  const [tree, setTree] = useState([]);
  const [mobilePane, setMobilePane] = useState("editor");
  const [openTabs, setOpenTabs] = useState([]);
  const [activeTab, setActiveTab] = useState(null);
  const [showBottomPanel, setShowBottomPanel] = useState(true);

  const dispatch = useDispatch();

  const handleGetProject = async () => {
    try {
      const data = await getProjectById(id);
      dispatch(setCurrentProject(data));
    } catch (err) {
      console.error("Failed to load project:", err);
    }
  };

  const loadTree = async () => {
    try {
      const data = await getTree(id);
      setTree(data || []);
    } catch (err) {
      console.error("Failed to load file tree:", err);
    }
  };

  useEffect(() => {
    handleGetProject();
    loadTree();
  }, [id]);

  const openFile = (file) => {
    const exist = openTabs.find((tab) => tab._id === file._id);
    if (!exist) setOpenTabs((prev) => [...prev, file]);
    setActiveTab(file);
    setShowPreview(false);
    setMobilePane("editor");
  };

  return (
    <div className="relative flex h-screen flex-col overflow-hidden bg-[#08080c] text-white">
      {/* Background ambient lighting */}
      <div className="pointer-events-none absolute -top-40 left-1/3 -z-10 h-96 w-96 rounded-full bg-indigo-500/10 blur-[150px]" />
      <div className="pointer-events-none absolute -top-20 right-1/4 -z-10 h-80 w-80 rounded-full bg-purple-500/10 blur-[150px]" />

      {/* Top Application Bar */}
      <TopBar showPreview={showPreview} setShowPreview={setShowPreview} />

      <div className="flex flex-1 overflow-hidden min-h-0">
        {/* Desktop Vertical Activity Bar */}
        <div className="hidden md:block">
          <ActivityBar
            showAiChat={showAiChat}
            showExplorer={showExplorer}
            showTerminal={showBottomPanel}
            setShowAiChat={setShowAiChat}
            setShowExplorer={setShowExplorer}
            setShowTerminal={setShowBottomPanel}
          />
        </div>

        {/* File Explorer Pane */}
        <div
          className={`${
            mobilePane === "explorer" ? "flex" : "hidden"
          } w-full md:flex md:w-auto`}
        >
          <AnimatePresence initial={false}>
            {showExplorer && (
              <Explorer
                projectId={id}
                tree={tree}
                openFile={openFile}
                reloadTree={loadTree}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Central Editor & Preview Pane */}
        <div
          className={`${
            mobilePane === "editor" ? "flex" : "hidden"
          } relative w-full min-w-0 flex-1 flex-col overflow-hidden border-x border-white/[0.06] md:flex`}
        >
          {/* Quick Floating Controls (Fullscreen & Toggle) */}
          <div className="pointer-events-none absolute right-2.5 top-2.5 z-40 flex items-center gap-2">
            {showPreview && (
              <motion.button
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                type="button"
                onClick={() => setIsPreviewFullScreen((v) => !v)}
                title={isPreviewFullScreen ? "Exit Fullscreen" : "Fullscreen Preview"}
                className="pointer-events-auto flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-[#111116]/95 text-zinc-400 shadow-xl shadow-black/50 backdrop-blur-md hover:text-white cursor-pointer"
              >
                {isPreviewFullScreen ? <FiMinimize2 className="text-xs" /> : <FiMaximize2 className="text-xs" />}
              </motion.button>
            )}

            <div className="pointer-events-auto flex items-center rounded-xl border border-white/10 bg-[#111116]/95 p-1 shadow-xl shadow-black/50 backdrop-blur-md">
              <button
                onClick={() => {
                  setShowPreview(false);
                  setIsPreviewFullScreen(false);
                }}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                  !showPreview
                    ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <FiCode className="text-xs" />
                <span className="hidden sm:inline">Editor</span>
              </button>

              <button
                onClick={() => setShowPreview(true)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                  showPreview
                    ? "bg-gradient-to-r from-indigo-600 to-indigo-700 text-white shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
              >
                <FiEye className="text-xs" />
                <span className="hidden sm:inline">Preview</span>
              </button>
            </div>
          </div>

          {/* Central Workspace: Editor or Preview */}
          <div className="flex min-h-0 flex-1 overflow-hidden">
            {showPreview ? (
              <Preview tree={tree} projectId={id} />
            ) : (
              <Editor
                activeTab={activeTab}
                openTabs={openTabs}
                setOpenTabs={setOpenTabs}
                setActiveTab={setActiveTab}
              />
            )}
          </div>

          {/* Fullscreen Overlay Preview */}
          <AnimatePresence>
            {showPreview && isPreviewFullScreen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="fixed inset-0 z-[100] bg-white dark:bg-[#07070c]"
              >
                <Preview tree={tree} projectId={id} />
                <button
                  type="button"
                  onClick={() => setIsPreviewFullScreen(false)}
                  title="Exit Fullscreen"
                  className="absolute right-4 top-4 z-[110] flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#111116]/95 px-3 py-1.5 text-xs font-semibold text-zinc-300 shadow-2xl backdrop-blur-md hover:text-white cursor-pointer"
                >
                  <FiMinimize2 className="text-xs" />
                  <span>Exit Fullscreen</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Terminal Panel */}
          <AnimatePresence>
            {showBottomPanel && (
              <div className="max-h-[45vh] md:max-h-none">
                <BottomPanel
                  projectId={id}
                  onClose={() => setShowBottomPanel(false)}
                />
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Right AI Chat Pane */}
        <div
          className={`${
            mobilePane === "chat" ? "flex" : "hidden"
          } w-full md:flex md:w-auto`}
        >
          <AnimatePresence initial={false}>
            {showAiChat && (
              <AiChat projectId={id} reloadTree={loadTree} />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar (md:hidden) */}
      <div className="flex items-center justify-around border-t border-white/[0.08] bg-[#0c0c10] py-2 md:hidden">
        <button
          onClick={() => {
            setMobilePane("explorer");
            setShowExplorer(true);
          }}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            mobilePane === "explorer" ? "text-indigo-400" : "text-zinc-500"
          }`}
        >
          <FiFolder className="text-lg" />
          <span>Files</span>
        </button>

        <button
          onClick={() => {
            setMobilePane("editor");
          }}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            mobilePane === "editor" ? "text-indigo-400" : "text-zinc-500"
          }`}
        >
          <FiCode className="text-lg" />
          <span>Editor</span>
        </button>

        <button
          onClick={() => {
            setMobilePane("chat");
            setShowAiChat(true);
          }}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            mobilePane === "chat" ? "text-indigo-400" : "text-zinc-500"
          }`}
        >
          <RiRobot2Line className="text-lg" />
          <span>AI Chat</span>
        </button>

        <button
          onClick={() => {
            setShowBottomPanel((v) => !v);
          }}
          className={`flex flex-col items-center gap-1 px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
            showBottomPanel ? "text-indigo-400" : "text-zinc-500"
          }`}
        >
          <RiTerminalBoxLine className="text-lg" />
          <span>Terminal</span>
        </button>
      </div>
    </div>
  );
}

export default ProjectPage;
