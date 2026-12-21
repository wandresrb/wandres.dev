import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

const { register, handleSubmit, formState } = useForm<Alta>({
  resolver: zodResolver(esquemaAlta),
});
// register conecta cada input sin re-render por tecla;
// formState trae errors, isDirty e isSubmitting listos para usar
