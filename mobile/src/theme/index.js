export const colors = {
    primary: '#8b5000',
    primary_container: '#f7961d',
    primary_gradient: ['#8b5000', '#f7961d'],
    secondary: '#4e5c8d',
    secondary_container: '#b9c7ff',
    tertiary: '#b02c2b',
    tertiary_container: '#ff8c83',
    background: '#fef8f8',
    surface: '#ffffff',
    surface_container_low: '#f8f2f2',
    surface_container: '#f2edec',
    surface_container_high: '#ede6e5',
    surface_container_highest: '#d9d0cf',
    on_surface: '#1d1b1b',
    on_surface_variant: '#544435',
    outline: '#877362',
    outline_variant: '#dac2ae',
    success: '#1b6d24',
    success_container: '#73c46f'
};

export const typography = {
    headline: {
        fontSize: 32,
        fontWeight: 'bold',
        color: colors.primary
    },
    title: {
        fontSize: 24,
        fontWeight: '700',
        color: colors.on_surface
    },
    subtitle: {
        fontSize: 18,
        fontWeight: '600',
        color: colors.primary_container
    },
    bodyLg: {
        fontSize: 16,
        fontWeight: '400',
        color: colors.on_surface
    },
    bodyMd: {
        fontSize: 14,
        fontWeight: '400',
        color: colors.on_surface_variant
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.secondary
    }
};
