import { useState, useMemo } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import { AutocompleteExtension } from './AutocompleteExtension';
import {
    Undo,
    Redo,
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Strikethrough,
    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,
    Code,
    List,
    ListOrdered
} from 'lucide-react';

export const Editor = () => {
    // Add a small state token to force React to re-render when Tiptap updates
    const [, setUpdateToken] = useState(0);

    const extensions = useMemo(() => [
        StarterKit,
        Underline,
        TextAlign.configure({
            types: ['heading', 'paragraph'],
        }),
        Placeholder.configure({
            placeholder: 'Start typing to see autocomplete suggestions...',
        }),
        AutocompleteExtension,
    ], []);

    const editor = useEditor({
        extensions,
        content: '',
        onTransaction: () => {
            // Force re-render for toolbar state
            setUpdateToken(prev => prev + 1);
        }
    });

    if (!editor) {
        return null;
    }

    const setHeading = (level: number | 'normal') => {
        if (level === 'normal') {
            editor.chain().focus().setParagraph().run();
        } else {
            editor.chain().focus().setHeading({ level: level as any }).run();
        }
    };

    const getCurrentHeading = () => {
        if (editor.isActive('heading', { level: 1 })) return 1;
        if (editor.isActive('heading', { level: 2 })) return 2;
        if (editor.isActive('heading', { level: 3 })) return 3;
        if (editor.isActive('heading', { level: 4 })) return 4;
        if (editor.isActive('heading', { level: 5 })) return 5;
        if (editor.isActive('heading', { level: 6 })) return 6;
        if (editor.isActive('paragraph')) return 'normal';
        return 'normal';
    };

    return (
        <div className="editor-container">
            <div className="toolbar">
                <button
                    onClick={() => editor.chain().focus().undo().run()}
                    disabled={!editor.can().undo()}
                    title="Undo"
                >
                    <Undo size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().redo().run()}
                    disabled={!editor.can().redo()}
                    title="Redo"
                >
                    <Redo size={18} />
                </button>

                <div className="toolbar-divider" />

                <select
                    value={getCurrentHeading()}
                    onChange={(e) => setHeading(e.target.value === 'normal' ? 'normal' : parseInt(e.target.value))}
                    className="heading-select"
                >
                    <option value="normal">Normal</option>
                    <option value="1">Heading 1</option>
                    <option value="2">Heading 2</option>
                    <option value="3">Heading 3</option>
                    <option value="4">Heading 4</option>
                    <option value="5">Heading 5</option>
                    <option value="6">Heading 6</option>
                </select>

                <div className="toolbar-divider" />

                <button
                    onClick={() => editor.chain().focus().toggleBold().run()}
                    className={editor.isActive('bold') ? 'is-active' : ''}
                    title="Bold"
                >
                    <Bold size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleItalic().run()}
                    className={editor.isActive('italic') ? 'is-active' : ''}
                    title="Italic"
                >
                    <Italic size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleUnderline().run()}
                    className={editor.isActive('underline') ? 'is-active' : ''}
                    title="Underline"
                >
                    <UnderlineIcon size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleStrike().run()}
                    className={editor.isActive('strike') ? 'is-active' : ''}
                    title="Strikethrough"
                >
                    <Strikethrough size={18} />
                </button>

                <div className="toolbar-divider" />

                <button
                    onClick={() => editor.chain().focus().setTextAlign('left').run()}
                    className={editor.isActive({ textAlign: 'left' }) ? 'is-active' : ''}
                    title="Align Left"
                >
                    <AlignLeft size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().setTextAlign('center').run()}
                    className={editor.isActive({ textAlign: 'center' }) ? 'is-active' : ''}
                    title="Align Center"
                >
                    <AlignCenter size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().setTextAlign('right').run()}
                    className={editor.isActive({ textAlign: 'right' }) ? 'is-active' : ''}
                    title="Align Right"
                >
                    <AlignRight size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().setTextAlign('justify').run()}
                    className={editor.isActive({ textAlign: 'justify' }) ? 'is-active' : ''}
                    title="Justify"
                >
                    <AlignJustify size={18} />
                </button>

                <div className="toolbar-divider" />

                <button
                    onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                    className={editor.isActive('codeBlock') ? 'is-active' : ''}
                    title="Code Block"
                >
                    <Code size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleBulletList().run()}
                    className={editor.isActive('bulletList') ? 'is-active' : ''}
                    title="Bullet List"
                >
                    <List size={18} />
                </button>
                <button
                    onClick={() => editor.chain().focus().toggleOrderedList().run()}
                    className={editor.isActive('orderedList') ? 'is-active' : ''}
                    title="Ordered List"
                >
                    <ListOrdered size={18} />
                </button>
            </div>
            <EditorContent editor={editor} className="tiptap-editor" />
        </div>
    );
};
