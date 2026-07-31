const FormInput = ({ label, error, ...props }) => (
  <div>
    {label && <label className="mb-1.5 block text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>}
    <input className="input-field" {...props} />
    {error && <p className="mt-1 text-xs text-danger-500">{error}</p>}
  </div>
);

export default FormInput;
