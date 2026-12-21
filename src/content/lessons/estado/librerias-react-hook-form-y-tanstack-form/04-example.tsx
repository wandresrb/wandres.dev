import { useForm } from "@tanstack/react-form";

function Registro() {
  const form = useForm({
    defaultValues: { email: "", password: "" }, // de aqui se infieren los tipos
    onSubmit: async ({ value }) => guardar(value),
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); form.handleSubmit(); }}>
      <form.Field
        name="email"
        children={(field) => (
          <input
            value={field.state.value}
            onChange={(e) => field.handleChange(e.target.value)}
          />
        )}
      />
    </form>
  );
}
