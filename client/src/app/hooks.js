import { useDispatch, useSelector } from 'react-redux';

// Thin wrappers kept in one place so components import hooks consistently
// (mirrors the pattern used in TypeScript projects with typed hooks).
export const useAppDispatch = () => useDispatch();
export const useAppSelector = useSelector;
