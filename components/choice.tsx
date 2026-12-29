type Props = { name: string; label: string; options: readonly string[] };

export function Choice({ name, label, options }: Props) {
  return (
    <fieldset>
      <legend className="mb-2 font-medium">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option, index) => (
          <label
            key={option}
            className="cursor-pointer rounded-xl border border-line px-4 py-3 hover:border-soft has-checked:border-lilac has-checked:bg-brand-deep has-focus-visible:outline-2 has-focus-visible:outline-lilac"
          >
            <input type="radio" name={name} value={option} defaultChecked={index === 0} className="sr-only" />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
