import { myAddressApi } from '../api/addresses'
import { CrudPanel } from '../components/CrudPanel'
import { mountProtected } from '../components/mount'
import { PageHeading } from '../components/PageHeading'
import type { Column } from '../components/Table'
import { useAxios } from '../hooks/useAxios'
import type { Address, AddressCreate } from '../types/Address'

const columns: Column<Address>[] = [
    { label: 'Endereço', render: ({ name }) => name },
    { label: 'Bairro', render: ({ district }) => district },
    { label: 'Cidade', render: ({ city }) => city },
]
const initialDraft: AddressCreate = { name: '', district: '', city: '' }
const toDraft = ({ name, district, city }: Address): AddressCreate => ({ name, district, city })

const AddressesPage = () => {
    const { isLoading, data, error, reload } = useAxios(myAddressApi.list)
    return (
        <>
            <PageHeading title="Meus endereços" description="Cadastre e gerencie os endereços da sua conta." />
            <CrudPanel
                label="endereço" listTitle="Endereços cadastrados" columns={columns} rows={data}
                fields={[{ key: 'name', label: 'Rua e número' }, { key: 'district', label: 'Bairro' }, { key: 'city', label: 'Cidade' }]}
                initialDraft={initialDraft} toDraft={toDraft} isLoading={isLoading} error={error} api={myAddressApi} onChange={reload} onRemove={reload}
            />
        </>
    )
}

mountProtected(AddressesPage)
