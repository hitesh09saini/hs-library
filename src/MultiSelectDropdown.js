import React, {
    useState,
    useEffect,
    useRef,
    useCallback,
} from "react";
import "./index.css";

const MultiSelectDropdown = React.memo(
    ({
        id,
        label,
        options = [],
        formData = {},
        required = false,
        onSelect = () => { },
        setFormData = () => { },
        onSearch = null,
        disabled = false,
        RenderComponent,
        noResultsFound = "No results found",
        className = "",
        style = {},
    }) => {
        const [search, setSearch] = useState("");
        const [isOpen, setIsOpen] = useState(false);
        const [results, setResults] = useState(options);
        const [loading, setLoading] = useState(false);
        const [selectedOptions, setSelectedOptions] = useState([]);
        const dropdownRef = useRef(null);
        const debounceTimeout = useRef(null);

        const OptionRenderer =
            RenderComponent || (({ opt }) => <span>{opt?.label}</span>);

        // close on outside click
        const handleOutsideClick = useCallback((e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setIsOpen(false);
                setSearch("");
            }
        }, []);

        useEffect(() => {
            document.addEventListener("mousedown", handleOutsideClick);
            return () => document.removeEventListener("mousedown", handleOutsideClick);
        }, [handleOutsideClick]);

        // handle select/deselect
        const handleSelect = useCallback(
            (value, fullOption) => {
                let newSelected;
                if (selectedOptions.some((opt) => opt.id === fullOption.id)) {
                    newSelected = selectedOptions.filter((opt) => opt.id !== fullOption.id);
                } else {
                    newSelected = [...selectedOptions, fullOption];
                }
                setSelectedOptions(newSelected);
                setFormData((prev) => ({
                    ...prev,
                    [id]: newSelected.map((opt) => opt.id),
                }));
                onSelect(newSelected);
            },
            [id, selectedOptions, onSelect, setFormData]
        );

        // sync from formData
        useEffect(() => {
            const currentValues = formData?.[id] || [];
            if (currentValues.length && options.length > 0) {
                const matches = options.filter((opt) =>
                    currentValues.includes(opt.id)
                );
                setSelectedOptions(matches);
            }
        }, [formData, id, options]);

        // debounce + async/local search
        useEffect(() => {
            if (!isOpen) {
                setLoading(false);
                setResults(options);
                setSearch("");
                return;
            }
            if (debounceTimeout.current) clearTimeout(debounceTimeout.current);

            debounceTimeout.current = setTimeout(async () => {
                const term = search.trim().toLowerCase();

                if (term) {
                    const localMatches = options.filter((opt) =>
                        opt?.label?.toLowerCase().includes(term)
                    );
                    if (localMatches.length > 0) {
                        setResults(localMatches);
                        setLoading(false);
                        return;
                    }
                }

                if (onSearch) {
                    setLoading(true);
                    try {
                        const fetched = await onSearch(search);
                        setResults(Array.isArray(fetched) ? fetched : []);
                    } catch {
                        setResults([]);
                    }
                    setLoading(false);
                } else {
                    setResults(options);
                    setLoading(false);
                }
            }, 300);

            return () => clearTimeout(debounceTimeout.current);
        }, [search, isOpen, onSearch, options]);

        return (
            <div
                className={`hs_container ${className}`}
                style={style}
                ref={dropdownRef}
            >
                {label && (
                    <label htmlFor={id} className="hs_label">
                        {label} {required && <span className="hs_required">*</span>}
                    </label>
                )}

                {/* Selected items as chips */}
                <div
                    className={`hs_multiWrapper ${disabled ? "hs_disabled" : ""}`}
                    onClick={() => !disabled && setIsOpen((prev) => !prev)}
                >
                    {selectedOptions.length > 0 ? (
                        selectedOptions.map((opt) => (
                            <span key={opt.id} className="hs_chip">
                                {opt.label}
                                <button
                                    type="button"
                                    className="hs_chipRemove"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleSelect(opt.id, opt);
                                    }}
                                >
                                    ✕
                                </button>
                            </span>
                        ))
                    ) : (
                        <span className="hs_multiPlaceholder">Select {label}</span>
                    )}
                </div>

                {isOpen && !disabled && (
                    <div className="hs_dropdown" role="listbox" id={`${id}-listbox`}>
                        <div className="hs_searchWrapper">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder={`Search ${label}`}
                                className="hs_searchInput"
                                autoFocus
                                aria-label={`Search ${label}`}
                            />
                        </div>

                        {loading ? (
                            <div className="hs_message">Searching...</div>
                        ) : results.length > 0 ? (
                            results.map((opt) => {
                                const selected = selectedOptions.some((s) => s.id === opt.id);
                                return (
                                    <div
                                        key={opt?.value ?? opt?.id}
                                        onClick={() => handleSelect(opt?.value ?? opt?.id, opt)}
                                        className={`hs_option ${selected ? "hs_optionSelected" : ""}`}
                                        role="option"
                                        aria-selected={selected}
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (e.key === "Enter" || e.key === " ") {
                                                e.preventDefault();
                                                handleSelect(opt?.value ?? opt?.id, opt);
                                            }
                                        }}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            readOnly
                                            className="hs_checkbox"
                                        />
                                        <OptionRenderer opt={opt} />
                                    </div>
                                );
                            })
                        ) : (
                            <div className="hs_message">{noResultsFound}</div>
                        )}
                    </div>
                )}
            </div>
        );
    }
);

export default MultiSelectDropdown;
