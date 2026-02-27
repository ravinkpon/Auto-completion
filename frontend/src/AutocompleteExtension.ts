import { Extension } from '@tiptap/core';
import { Plugin, PluginKey, Transaction, EditorState } from 'prosemirror-state';
import { Decoration, DecorationSet } from 'prosemirror-view';
import axios from 'axios';
import { auth } from './firebase';

const autocompleteKey = new PluginKey('autocomplete');

export const AutocompleteExtension = Extension.create({
    name: 'autocomplete',

    addProseMirrorPlugins() {
        return [
            new Plugin({
                key: autocompleteKey,
                state: {
                    init() {
                        return { suggestion: null, decorationSet: DecorationSet.empty };
                    },
                    apply(tr: Transaction, prevState: any, oldState: EditorState, newState: EditorState) {
                        const meta = tr.getMeta(autocompleteKey);
                        if (meta) {
                            if (meta.type === 'SET_SUGGESTION') {
                                const { suggestion, range } = meta.data;
                                const decos = [];
                                if (suggestion && suggestion.text) {
                                    const ghostTextBytes = suggestion.text.slice(suggestion.wordLength);
                                    if (ghostTextBytes.length > 0) {
                                        const widget = document.createElement('span');
                                        widget.className = 'autocomplete-ghost-text';
                                        widget.textContent = ghostTextBytes;
                                        decos.push(Decoration.widget(range.to, widget, {
                                            side: 1, // insert after cursor
                                        }));
                                    }
                                }
                                return {
                                    suggestion: suggestion ? { ...suggestion, range } : null,
                                    decorationSet: DecorationSet.create(tr.doc, decos)
                                };
                            }
                            if (meta.type === 'CLEAR') {
                                return { suggestion: null, decorationSet: DecorationSet.empty };
                            }
                        }

                        // If document changed but no specific meta, we clear suggestion
                        if (tr.docChanged) {
                            // If it's just typing, we actually want to trigger the search, but we handle that in the view update
                            // For safety, clear old decoration if it mapped to empty
                            return {
                                suggestion: prevState.suggestion,
                                decorationSet: prevState.decorationSet.map(tr.mapping, tr.doc)
                            };
                        }

                        return prevState;
                    },
                },
                props: {
                    decorations(state) {
                        return autocompleteKey.getState(state).decorationSet;
                    }
                },
                view(view) {
                    let timeoutId: any = null;

                    const onKeyDown = (event: KeyboardEvent) => {
                        if (event.key !== 'Tab') return;

                        const pluginState = autocompleteKey.getState(view.state);
                        if (!pluginState || !pluginState.suggestion) return;

                        event.preventDefault();
                        event.stopPropagation();

                        const { text, wordLength, range } = pluginState.suggestion;

                        const remainingText = text.slice(wordLength);
                        if (!remainingText) return;

                        view.dispatch(
                            view.state.tr
                                .insertText(remainingText, range.to)
                                .setMeta(autocompleteKey, { type: 'CLEAR' })
                        );
                    };

                    // 👇 attach DOM listener (this is the key)
                    view.dom.addEventListener('keydown', onKeyDown, true);

                    return {
                        destroy() {
                            view.dom.removeEventListener('keydown', onKeyDown, true);
                        },

                        update(view, prevState) {
                            const state = view.state;
                            if (state.doc.eq(prevState.doc) && state.selection.eq(prevState.selection)) return;

                            const { $from, empty } = state.selection;

                            if (!empty) {
                                if (autocompleteKey.getState(state).suggestion) {
                                    view.dispatch(state.tr.setMeta(autocompleteKey, { type: 'CLEAR' }));
                                }
                                return;
                            }

                            // simple word boundary detection
                            const textBefore = $from.parent.textBetween(0, $from.parentOffset);
                            const match = textBefore.match(/([A-Za-z0-9_]+)$/);

                            if (timeoutId) clearTimeout(timeoutId);

                            if (match) {
                                const currentWord = match[1];
                                const range = { from: $from.pos - currentWord.length, to: $from.pos };

                                timeoutId = setTimeout(async () => {
                                    console.log("Autocomplete triggered for word:", currentWord);
                                    try {
                                        const user = auth.currentUser;
                                        if (!user) {
                                            console.log("No authenticated user found. Skipping autocomplete.");
                                            return;
                                        }
                                        const token = await user.getIdToken();

                                        console.log(`Fetching from: http://localhost:8000/autocomplete?query=${currentWord}`);
                                        const res = await axios.get(`http://localhost:8000/autocomplete?query=${currentWord}`, {
                                            headers: { Authorization: `Bearer ${token}` }
                                        });

                                        const data = res.data;
                                        console.log("Received data from backend:", data);
                                        let foundSuggestion = null;

                                        if (data && data.length > 0) {
                                            // find exact prefix match to show proper ghost text
                                            const matchOpt = data.find((rowObj: any) => rowObj.text.toLowerCase().startsWith(currentWord.toLowerCase()));
                                            console.log("Matched suggestion:", matchOpt);
                                            if (matchOpt) {
                                                foundSuggestion = {
                                                    text: matchOpt.text,
                                                    wordLength: currentWord.length
                                                };
                                            }
                                        }

                                        if (foundSuggestion) {
                                            console.log("Dispatching suggestion to view:", foundSuggestion);
                                            view.dispatch(view.state.tr.setMeta(autocompleteKey, { type: 'SET_SUGGESTION', data: { suggestion: foundSuggestion, range } }));
                                        } else {
                                            view.dispatch(view.state.tr.setMeta(autocompleteKey, { type: 'CLEAR' }));
                                        }
                                    } catch (err) {
                                        console.error("Failed to fetch suggestion", err);
                                        view.dispatch(view.state.tr.setMeta(autocompleteKey, { type: 'CLEAR' }));
                                    }
                                }, 300); // debounce 300ms
                            } else {
                                if (autocompleteKey.getState(state).suggestion) {
                                    view.dispatch(state.tr.setMeta(autocompleteKey, { type: 'CLEAR' }));
                                }
                            }
                        }
                    };
                }
            })
        ];
    },
});
