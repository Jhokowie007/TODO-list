* ==============================================================================
* FUNCTION : Contains
* FUNGSI   : Polyfill ala Javascript Array.includes() atau String.includes()
* CARA PAKE: 
* 1. Pakai Array : Contains("Apel", @laBuah) && WAJIB pakai '@' kalau array
* 2. Pakai String: Contains("Apel", "Apel,Jeruk,Mangga")
* ==============================================================================
Function Contains
Lparameters eExpression, taCollection

Local llFound
llFound = .F.

Do Case
    * Skenario 1: taCollection adalah Array beneran
    * Kita cek apakah elemen pertamanya ada wujudnya
    Case Type("taCollection[1]") <> "U"
        * ASCAN adalah versi native dari .includes() atau .indexOf() di VFP
        * Mengembalikan nomor urut index jika ketemu, atau 0 jika tidak ada
        * Flag 1 di paling belakang artinya EXACT MATCH (seperti JS yang strict)
        llFound = (Ascan(taCollection, eExpression, 1, -1, 0, 1) > 0)
        
    * Skenario 2: taCollection adalah String CSV (Ini lebih praktis buat VFP)
    Case Vartype(taCollection) = "C"
        Local Array laTemp[1]
        * ALINES otomatis memecah string jadi array berdasarkan koma (,)
        * Flag 1 artinya abaikan spasi kosong di depan/belakang teks
        Alines(laTemp, taCollection, 1, ",")
        llFound = (Ascan(laTemp, eExpression, 1, -1, 0, 1) > 0)
        
    * Skenario 3: Bukan array dan bukan string
    Otherwise
        llFound = .F.
Endcase

Return llFound
Endfunc