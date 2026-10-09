import React, { useState } from 'react';
import { AnimatePresence, motion } from "motion/react";
import { 
  FiChevronRight, 
  FiFilePlus, 
  FiFolderPlus, 
  FiEdit2, 
  FiTrash2, 
  FiFolder 
} from 'react-icons/fi';
import { BsFolderFill, BsFolder2Open } from 'react-icons/bs';
import { getFileIcon, getFolderColor } from '../utils/customizeIcon';
import { createFile, createFolder, deleteFile, updateFile } from '../features/file';
import { createPortal } from "react-dom";

function Folder({ projectId, tree, reloadTree, node, openFile }) {
  const [folderName, setFolderName] = useState("");
  const [fileName, setFileName] = useState("");
  const [open, setOpen] = useState(false);
  const folderColor = getFolderColor(node?.name);
  const [creatingFolderIn, setCreatingFolderIn] = useState(null);
  const [creatingFileIn, setCreatingFileIn] = useState(null);
  const [menu, setMenu] = useState(null);
  const [renaming, setRenaming] = useState(false);
  const [renameValue, setRenameValue] = useState("");

  const handleCreateFolder = async () => {
    if (!folderName.trim()) return;
    await createFolder({ projectId, name: folderName.trim(), parentId: node?._id });
    await reloadTree();
  };

  const handleCreateFile = async () => {
    if (!fileName.trim()) return;
    const lang = fileName.split(".").pop();
    await createFile({ projectId, name: fileName.trim(), parentId: node?._id, language: lang });
    await reloadTree();
  };

  const handleDeleteFile = async () => {
    await deleteFile(node?._id);
    await reloadTree();
  };

  const handleRenameFile = async () => {
    if (!renameValue.trim()) return;
    await updateFile({ name: renameValue.trim(), id: node?._id, content: node?.content });
    await reloadTree();
  };

  const handleNewFolder = (folder) => {
    setCreatingFolderIn(folder._id);
    setCreatingFileIn(null);
  };

  const handleNewFile = (folder) => {
    setCreatingFileIn(folder._id);
    setCreatingFolderIn(null);
  };

  if (node.type === "file") {
    const { icon: Icon, color } = getFileIcon(node.name);
    return (
      <div className="relative select-none">
        <motion.div
          whileHover={{ x: 2 }}
          transition={{ duration: 0.15, ease: "easeOut" }}
          className="group flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
          onClick={() => openFile(node)}
          onContextMenu={(e) => {
            e.preventDefault();
            setMenu({ x: e.clientX, y: e.clientY });
          }}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Icon className={`text-[14px] shrink-0 ${color}`} />
            <span className="truncate text-[12.5px] text-zinc-300 transition-colors group-hover:text-white">
              {node?.name}
            </span>
          </div>
        </motion.div>

        {/* File Context Menu */}
        {menu &&
          createPortal(
            <>
              <motion.div
                className="fixed inset-0 z-40"
                onClick={() => setMenu(null)}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -6 }}
                transition={{ duration: 0.14, ease: "easeOut" }}
                className="fixed z-50 w-48 rounded-xl border border-white/[0.1] bg-[#14141a]/95 py-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
                style={{ left: menu.x, top: menu.y }}
              >
                <button
                  className="mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
                  onClick={() => {
                    setMenu(null);
                    setRenaming(true);
                  }}
                >
                  <FiEdit2 className="text-xs" />
                  <span>Rename</span>
                </button>
                <button
                  className="mx-1 flex w-[calc(100%-8px)] items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[12.5px] font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                  onClick={() => {
                    handleDeleteFile();
                    setMenu(null);
                  }}
                >
                  <FiTrash2 className="text-xs" />
                  <span>Delete</span>
                </button>
              </motion.div>
            </>,
            document.body
          )}

        {/* Rename Input */}
        {renaming && (
          <div className="py-1 pl-1">
            <motion.input
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              autoFocus
              value={renameValue}
              placeholder={node?.name}
              className="w-full rounded-lg border border-indigo-500/50 bg-white/[0.06] px-2.5 py-1 text-[12px] text-white placeholder-zinc-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/20"
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleRenameFile();
                  setRenameValue("");
                  setRenaming(false);
                }
                if (e.key === "Escape") {
                  setRenameValue("");
                  setRenaming(false);
                }
              }}
            />
          </div>
        )}
      </div>
    );
  }

  // Folder Node Render
  return (
    <div className="relative select-none">
      <motion.div
        whileHover={{ x: 2 }}
        transition={{ duration: 0.15, ease: "easeOut" }}
        className="group flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
        onContextMenu={(e) => {
          e.preventDefault();
          setMenu({ x: e.clientX, y: e.clientY });
        }}
      >
        <div
          className="flex min-w-0 flex-1 items-center gap-2"
          onClick={() => setOpen(!open)}
        >
          <motion.div
            animate={{ rotate: open ? 90 : 0 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="shrink-0"
          >
            <FiChevronRight className="text-[12px] text-zinc-500" />
          </motion.div>

          {open ? (
            <BsFolder2Open className={`text-[15px] shrink-0 ${folderColor}`} />
          ) : (
            <BsFolderFill className={`text-[15px] shrink-0 ${folderColor}`} />
          )}

          <span className="truncate text-[12.5px] font-medium text-zinc-300 transition-colors group-hover:text-white">
            {node?.name}
          </span>
        </div>

        {/* Hover Quick Actions */}
        <div className="flex sm:hidden group-hover:flex items-center gap-1">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
            title="New File"
            onClick={(e) => {
              e.stopPropagation();
              handleNewFile(node);
              setOpen(true);
            }}
          >
            <FiFilePlus className="text-xs" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.92 }}
            className="rounded p-1 text-zinc-400 hover:bg-white/10 hover:text-white cursor-pointer"
            title="New Folder"
            onClick={(e) => {
              e.stopPropagation();
              handleNewFolder(node);
              setOpen(true);
            }}
          >
            <FiFolderPlus className="text-xs" />
          </motion.button>
        </div>
      </motion.div>

      {/* Folder Context Menu */}
      {menu &&
        createPortal(
          <>
            <motion.div
              className="fixed inset-0 z-40"
              onClick={() => setMenu(null)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -6 }}
              transition={{ duration: 0.14, ease: "easeOut" }}
              className="fixed z-50 w-48 rounded-xl border border-white/[0.1] bg-[#14141a]/95 py-1.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
              style={{ left: menu.x, top: menu.y }}
            >
              <button
                className="mx-1 flex w-[calc(100%-8px)] items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
                onClick={() => {
                  setMenu(null);
                  handleNewFile(node);
                  setOpen(true);
                }}
              >
                <FiFilePlus className="text-xs" />
                <span>New File</span>
              </button>

              <button
                className="mx-1 flex w-[calc(100%-8px)] items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
                onClick={() => {
                  setMenu(null);
                  handleNewFolder(node);
                  setOpen(true);
                }}
              >
                <FiFolderPlus className="text-xs" />
                <span>New Folder</span>
              </button>

              <div className="my-1 h-px bg-white/[0.08]" />

              <button
                className="mx-1 flex w-[calc(100%-8px)] items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-zinc-300 transition-colors hover:bg-white/[0.08] hover:text-white cursor-pointer"
                onClick={() => {
                  setMenu(null);
                  setRenaming(true);
                }}
              >
                <FiEdit2 className="text-xs" />
                <span>Rename</span>
              </button>

              {node.parentId != null && (
                <button
                  className="mx-1 flex w-[calc(100%-8px)] items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[12.5px] font-medium text-red-400 transition-colors hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                  onClick={() => {
                    handleDeleteFile();
                    setMenu(null);
                  }}
                >
                  <FiTrash2 className="text-xs" />
                  <span>Delete</span>
                </button>
              )}
            </motion.div>
          </>,
          document.body
        )}

      {/* Children Folders / Files */}
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.16, ease: "easeOut" }}
          className="ml-4 overflow-hidden border-l border-white/[0.06] pl-1"
        >
          {node.children?.map((child, idx) => (
            <Folder
              key={child._id || child.name || idx}
              projectId={projectId}
              tree={tree}
              openFile={openFile}
              reloadTree={reloadTree}
              node={child}
            />
          ))}
        </motion.div>
      )}

      {/* Creating Folder Inline Input */}
      {creatingFolderIn === node._id && (
        <div className="py-1 pl-4">
          <motion.input
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            autoFocus
            value={folderName}
            placeholder="Folder name..."
            className="w-full rounded-lg border border-indigo-500/50 bg-white/[0.06] px-2.5 py-1 text-[12px] text-white placeholder-zinc-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/20"
            onChange={(e) => setFolderName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleCreateFolder();
                setFolderName("");
                setCreatingFolderIn(null);
              }
              if (e.key === "Escape") {
                setFolderName("");
                setCreatingFolderIn(null);
              }
            }}
          />
        </div>
      )}

      {/* Creating File Inline Input */}
      {creatingFileIn === node._id && (
        <div className="py-1 pl-4">
          <motion.input
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            autoFocus
            value={fileName}
            placeholder="File name (e.g. App.jsx)..."
            className="w-full rounded-lg border border-indigo-500/50 bg-white/[0.06] px-2.5 py-1 text-[12px] text-white placeholder-zinc-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/20"
            onChange={(e) => setFileName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleCreateFile();
                setFileName("");
                setCreatingFileIn(null);
              }
              if (e.key === "Escape") {
                setFileName("");
                setCreatingFileIn(null);
              }
            }}
          />
        </div>
      )}

      {/* Renaming Folder Inline Input */}
      {renaming && (
        <div className="py-1 pl-4">
          <motion.input
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            autoFocus
            value={renameValue}
            placeholder={node?.name}
            className="w-full rounded-lg border border-indigo-500/50 bg-white/[0.06] px-2.5 py-1 text-[12px] text-white placeholder-zinc-500 outline-none transition-all focus:ring-2 focus:ring-indigo-500/20"
            onChange={(e) => setRenameValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleRenameFile();
                setRenameValue("");
                setRenaming(false);
              }
              if (e.key === "Escape") {
                setRenameValue("");
                setRenaming(false);
              }
            }}
          />
        </div>
      )}
    </div>
  );
}

export default Folder;
